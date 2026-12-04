import { createSlice } from '@reduxjs/toolkit';

const TIEN_TO_NHAP_CUC_BO = 'examhub_nhap_bai_thi_';

export const taoKhoaNhapCucBo = (luotThiId) => `${TIEN_TO_NHAP_CUC_BO}${luotThiId}`;
/*
 * [GHI CHÚ HÀM]: taoKhoaNhapCucBo
 * - Chức năng: Sinh khóa lưu nháp riêng biệt trong localStorage cho từng lượt thi để tránh ghi đè giữa các đề thi khác nhau.
 * - Kiến thức áp dụng: ES6 Arrow Function, Template String.
 */

const docNhapTuLocalStorage = (luotThiId) => {
  if (!luotThiId) return null;
  try {
    const chuoi = window.localStorage.getItem(taoKhoaNhapCucBo(luotThiId));
    return chuoi ? JSON.parse(chuoi) : null;
  } catch {
    return null;
  }
};
/*
 * [GHI CHÚ HÀM]: docNhapTuLocalStorage
 * - Chức năng: Khôi phục danh sách đáp án đã chọn và các câu đánh dấu xem lại từ localStorage khi thí sinh tải lại trang (F5).
 * - Kiến thức áp dụng: Web Storage API (localStorage), JSON.parse an toàn.
 */

const ghiNhapVaoLocalStorage = (luotThiId, duLieuNhap) => {
  if (!luotThiId) return;
  try {
    window.localStorage.setItem(taoKhoaNhapCucBo(luotThiId), JSON.stringify(duLieuNhap));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
};
/*
 * [GHI CHÚ HÀM]: ghiNhapVaoLocalStorage
 * - Chức năng: Tự động lưu bản nháp bài làm (đáp án đã chọn, câu xem lại, vị trí câu hiện tại) vào localStorage ngay sau mỗi thao tác chọn.
 * - Kiến thức áp dụng: Web Storage API (localStorage), JSON.stringify.
 */

export const xoaNhapTrongLocalStorage = (luotThiId) => {
  if (!luotThiId) return;
  try {
    window.localStorage.removeItem(taoKhoaNhapCucBo(luotThiId));
  } catch {
    // Bỏ qua lỗi lưu trữ
  }
};
/*
 * [GHI CHÚ HÀM]: xoaNhapTrongLocalStorage
 * - Chức năng: Dọn dẹp bản nháp cục bộ trong localStorage sau khi thí sinh nộp bài thành công.
 * - Kiến thức áp dụng: Web Storage API (removeItem), quản lý vòng đời dữ liệu nháp.
 */

const trangThaiKhoiTao = {
  luotThiId: null,
  lanThiThu: 1,
  deThi: null,
  danhSachCauHoi: [],
  chiSoCauHienTai: 0,
  dapAnDaChonTheoCau: {},
  cauDanhDauXemLai: {},
  thoiDiemBatDau: null,
  thoiDiemHetHan: null,
  chenhLechThoiGianMs: 0,
  soLanRoiTab: 0,
  trangThaiDongBoNhap: 'san_sang',
  thoiDiemDongBoCuoi: null,
  coThayDoiChuaDongBo: false,
};

const latCatBaiThiDangLam = createSlice({
  name: 'baiThiDangLam',
  initialState: trangThaiKhoiTao,
  reducers: {
    khoiTaoPhienThi: (_state, action) => {
      const {
        luotThiId,
        lanThiThu = 1,
        deThi,
        danhSachCauHoi = [],
        thoiDiemBatDau,
        thoiDiemHetHan,
        thoiGianMayChu,
        soLanRoiTab = 0,
      } = action.payload;

      const nhapCucBo = docNhapTuLocalStorage(luotThiId);
      const dapAnKhoiTao = {};
      const xemLaiKhoiTao = {};

      danhSachCauHoi.forEach((cauHoi) => {
        const idStr = cauHoi._id;
        const dapAnServer = Array.isArray(cauHoi.dapAnDaChon) ? cauHoi.dapAnDaChon : [];
        const dapAnLocal = nhapCucBo?.dapAnDaChonTheoCau?.[idStr];

        // Ưu tiên bản nháp local mới nhất nếu có chọn đáp án, ngược lại dùng dữ liệu từ server
        const tapIdHopLe = new Set(cauHoi.danhSachDapAn.map((d) => d._id));
        const dapAnHopNhat =
          Array.isArray(dapAnLocal) && dapAnLocal.length > 0
            ? dapAnLocal.filter((id) => tapIdHopLe.has(id))
            : dapAnServer.filter((id) => tapIdHopLe.has(id));

        dapAnKhoiTao[idStr] = dapAnHopNhat;
        xemLaiKhoiTao[idStr] =
          nhapCucBo?.cauDanhDauXemLai?.[idStr] !== undefined
            ? Boolean(nhapCucBo.cauDanhDauXemLai[idStr])
            : Boolean(cauHoi.danhDauXemLai);
      });

      const chiSoBanDau =
        typeof nhapCucBo?.chiSoCauHienTai === 'number' &&
        nhapCucBo.chiSoCauHienTai >= 0 &&
        nhapCucBo.chiSoCauHienTai < danhSachCauHoi.length
          ? nhapCucBo.chiSoCauHienTai
          : 0;

      const chenhLechMs = thoiGianMayChu
        ? new Date(thoiGianMayChu).getTime() - Date.now()
        : 0;

      ghiNhapVaoLocalStorage(luotThiId, {
        dapAnDaChonTheoCau: dapAnKhoiTao,
        cauDanhDauXemLai: xemLaiKhoiTao,
        chiSoCauHienTai: chiSoBanDau,
      });

      return {
        ...trangThaiKhoiTao,
        luotThiId,
        lanThiThu,
        deThi,
        danhSachCauHoi,
        chiSoCauHienTai: chiSoBanDau,
        dapAnDaChonTheoCau: dapAnKhoiTao,
        cauDanhDauXemLai: xemLaiKhoiTao,
        thoiDiemBatDau,
        thoiDiemHetHan,
        chenhLechThoiGianMs: chenhLechMs,
        soLanRoiTab,
        trangThaiDongBoNhap: 'da_dong_bo',
      };
    },

    chonDapAnCauHoi: (state, action) => {
      const { cauHoiId, dapAnId, loaiCauHoi } = action.payload;
      const danhSachCu = state.dapAnDaChonTheoCau[cauHoiId] || [];

      let danhSachMoi;
      if (loaiCauHoi === 'nhieu_dap_an') {
        danhSachMoi = danhSachCu.includes(dapAnId)
          ? danhSachCu.filter((id) => id !== dapAnId)
          : [...danhSachCu, dapAnId];
      } else {
        danhSachMoi = [dapAnId];
      }

      const dapAnDaChonMoi = {
        ...state.dapAnDaChonTheoCau,
        [cauHoiId]: danhSachMoi,
      };

      ghiNhapVaoLocalStorage(state.luotThiId, {
        dapAnDaChonTheoCau: dapAnDaChonMoi,
        cauDanhDauXemLai: state.cauDanhDauXemLai,
        chiSoCauHienTai: state.chiSoCauHienTai,
      });

      return {
        ...state,
        dapAnDaChonTheoCau: dapAnDaChonMoi,
        coThayDoiChuaDongBo: true,
        trangThaiDongBoNhap: 'cho_dong_bo',
      };
    },

    chuyenDanhDauXemLai: (state, action) => {
      const { cauHoiId } = action.payload;
      const xemLaiMoi = {
        ...state.cauDanhDauXemLai,
        [cauHoiId]: !state.cauDanhDauXemLai[cauHoiId],
      };

      ghiNhapVaoLocalStorage(state.luotThiId, {
        dapAnDaChonTheoCau: state.dapAnDaChonTheoCau,
        cauDanhDauXemLai: xemLaiMoi,
        chiSoCauHienTai: state.chiSoCauHienTai,
      });

      return {
        ...state,
        cauDanhDauXemLai: xemLaiMoi,
        coThayDoiChuaDongBo: true,
        trangThaiDongBoNhap: 'cho_dong_bo',
      };
    },

    chuyenDenCauHoi: (state, action) => {
      const chiSoMoi = action.payload;
      if (chiSoMoi < 0 || chiSoMoi >= state.danhSachCauHoi.length) {
        return state;
      }

      ghiNhapVaoLocalStorage(state.luotThiId, {
        dapAnDaChonTheoCau: state.dapAnDaChonTheoCau,
        cauDanhDauXemLai: state.cauDanhDauXemLai,
        chiSoCauHienTai: chiSoMoi,
      });

      return {
        ...state,
        chiSoCauHienTai: chiSoMoi,
      };
    },

    capNhatSoLanRoiTab: (state, action) => ({
      ...state,
      soLanRoiTab: action.payload,
    }),

    capNhatTrangThaiDongBo: (state, action) => ({
      ...state,
      trangThaiDongBoNhap: action.payload.trangThai,
      thoiDiemDongBoCuoi: action.payload.thoiDiem || state.thoiDiemDongBoCuoi,
      coThayDoiChuaDongBo:
        action.payload.trangThai === 'da_dong_bo' ? false : state.coThayDoiChuaDongBo,
    }),

    xoaPhienThi: (state) => {
      xoaNhapTrongLocalStorage(state.luotThiId);
      return trangThaiKhoiTao;
    },
  },
});
/*
 * [GHI CHÚ HÀM]: latCatBaiThiDangLam (Redux Toolkit createSlice)
 * - Chức năng: Quản lý toàn bộ trạng thái nghiệp vụ bài thi đang làm (câu hỏi, đáp án chọn 1/nhiều, đánh dấu xem lại, vị trí câu, đồng bộ nháp localStorage + server và số lần rời tab) theo phong cách bất biến không đột biến trực tiếp state.
 * - Kiến thức áp dụng: Redux Toolkit createSlice, Immutable State Updates (ES6 Spread/Filter), đồng bộ bền vững localStorage chống mất bài khi F5.
 */

export const {
  khoiTaoPhienThi,
  chonDapAnCauHoi,
  chuyenDanhDauXemLai,
  chuyenDenCauHoi,
  capNhatSoLanRoiTab,
  capNhatTrangThaiDongBo,
  xoaPhienThi,
} = latCatBaiThiDangLam.actions;

export const chuyenDoiPayloadTraLoi = (danhSachCauHoi, dapAnDaChonTheoCau, cauDanhDauXemLai) =>
  danhSachCauHoi.map((cauHoi) => ({
    cauHoi: cauHoi._id,
    dapAnDaChon: dapAnDaChonTheoCau[cauHoi._id] || [],
    danhDauXemLai: Boolean(cauDanhDauXemLai[cauHoi._id]),
  }));
/*
 * [GHI CHÚ HÀM]: chuyenDoiPayloadTraLoi
 * - Chức năng: Chuyển cấu trúc Map/Object trong Redux store thành mảng danhSachCauTraLoi đúng chuẩn schema Backend để lưu nháp hoặc nộp bài.
 * - Kiến thức áp dụng: Pure Selector Helper, Array.prototype.map, tách biệt định dạng UI state và API DTO.
 */

export default latCatBaiThiDangLam.reducer;
