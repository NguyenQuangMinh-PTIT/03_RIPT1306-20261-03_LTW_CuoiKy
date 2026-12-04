import mongoose from 'mongoose';

const luocDoMonHoc = new mongoose.Schema(
  {
    maMon: {
      type: String,
      required: [true, 'Mã môn học không được để trống'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [2, 'Mã môn học tối thiểu 2 ký tự'],
      maxlength: [20, 'Mã môn học tối đa 20 ký tự'],
    },
    tenMon: {
      type: String,
      required: [true, 'Tên môn học không được để trống'],
      trim: true,
      minlength: [2, 'Tên môn học tối thiểu 2 ký tự'],
      maxlength: [150, 'Tên môn học tối đa 150 ký tự'],
    },
    moTa: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Mô tả tối đa 1000 ký tự'],
    },
    soTinChi: {
      type: Number,
      default: 3,
      min: [1, 'Số tín chỉ tối thiểu là 1'],
      max: [10, 'Số tín chỉ tối đa là 10'],
    },
    nguoiTao: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Thiếu thông tin người tạo môn học'],
    },
    kichHoat: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'monhocs',
  }
);

luocDoMonHoc.index({ tenMon: 1, kichHoat: 1 });

export const MonHoc = mongoose.model('MonHoc', luocDoMonHoc);
