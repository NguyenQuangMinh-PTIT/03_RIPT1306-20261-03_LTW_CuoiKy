import { createSlice } from '@reduxjs/toolkit';

const TIEN_TO_NHAP_CUC_BO = 'examhub_nhap_bai_thi_';

export const taoKhoaNhapCucBo = (luotThiId) => `${TIEN_TO_NHAP_CUC_BO}${luotThiId}`;


const docNhapTuLocalStorage = (luotThiId) => {
  if (!luotThiId) return null;
  try {
    const chuoi = window.localStorage.getItem(taoKhoaNhapCucBo(luotThiId));
    return chuoi ? JSON.parse(chuoi) : null;
  } catch {
    return null;
  }
};


const ghiNhapVaoLocalStorage = (luotThiId, duLieuNhap) => {
  if (!luotThiId) return;
  try {
    window.localStorage.setItem(taoKhoaNhapCucBo(luotThiId), JSON.stringify(duLieuNhap));
  } catch {

  }
};


export const xoaNhapTrongLocalStorage = (luotThiId) => {
  if (!luotThiId) return;
  try {
    window.localStorage.removeItem(taoKhoaNhapCucBo(luotThiId));
  } catch {

  }
};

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


export default latCatBaiThiDangLam.reducer;
