import mongoose from 'mongoose';

const luocDoCauTrucDaTron = new mongoose.Schema(
  {
    cauHoi: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CauHoi',
      required: true,
    },
    thuTuDapAn: [
      {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
      },
    ],
  },
  { _id: false }
);

const luocDoCauTraLoi = new mongoose.Schema(
  {
    cauHoi: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CauHoi',
      required: true,
    },
    dapAnDaChon: [
      {
        type: mongoose.Schema.Types.ObjectId,
      },
    ],
    danhDauXemLai: {
      type: Boolean,
      default: false,
    },
    dungHaySai: {
      type: Boolean,
      default: null,
    },
    diemDatDuoc: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const luocDoRoiTab = new mongoose.Schema(
  {
    thoiDiem: {
      type: Date,
      default: Date.now,
    },
    lyDo: {
      type: String,
      trim: true,
      default: 'Chuyển sang tab hoặc cửa sổ khác',
    },
  },
  { _id: false }
);

const luocDoLuotThi = new mongoose.Schema(
  {
    deThi: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeThi',
      required: [true, 'Lượt thi phải gắn với một đề thi'],
      index: true,
    },
    thiSinh: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Lượt thi phải gắn với một thí sinh'],
      index: true,
    },
    lanThiThu: {
      type: Number,
      required: true,
      min: 1,
    },
    thoiDiemBatDau: {
      type: Date,
      required: true,
      default: Date.now,
    },
    thoiDiemHetHan: {
      type: Date,
      required: true,
    },
    thoiDiemNopBai: {
      type: Date,
      default: null,
    },
    thoiGianLamThucTeGiay: {
      type: Number,
      default: 0,
      min: 0,
    },
    trangThai: {
      type: String,
      enum: {
        values: ['dang_lam', 'da_nop', 'het_gio_tu_nop'],
        message: 'Trạng thái lượt thi không hợp lệ',
      },
      default: 'dang_lam',
      index: true,
    },
    cauTrucDaTron: {
      type: [luocDoCauTrucDaTron],
      default: [],
    },
    danhSachCauTraLoi: {
      type: [luocDoCauTraLoi],
      default: [],
    },
    soCauDung: {
      type: Number,
      default: 0,
      min: 0,
    },
    tongSoCau: {
      type: Number,
      default: 0,
      min: 0,
    },
    diemSo: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    soLanRoiTab: {
      type: Number,
      default: 0,
      min: 0,
    },
    lichSuRoiTab: {
      type: [luocDoRoiTab],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'luotthis',
  }
);

luocDoLuotThi.index({ deThi: 1, thiSinh: 1, lanThiThu: 1 }, { unique: true });
luocDoLuotThi.index({ deThi: 1, trangThai: 1, diemSo: -1 });
luocDoLuotThi.index({ thiSinh: 1, createdAt: -1 });

export const LuotThi = mongoose.model('LuotThi', luocDoLuotThi);
