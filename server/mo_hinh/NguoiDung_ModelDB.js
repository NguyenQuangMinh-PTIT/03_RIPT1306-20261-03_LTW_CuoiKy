import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const SO_VONG_MUOI_BCRYPT = 10;

const luocDoNguoiDung = new mongoose.Schema(
  {
    hoTen: {
      type: String,
      required: [true, 'Họ và tên không được để trống'],
      trim: true,
      minlength: [2, 'Họ và tên tối thiểu 2 ký tự'],
      maxlength: [100, 'Họ và tên tối đa 100 ký tự'],
    },
    email: {
      type: String,
      required: [true, 'Email không được để trống'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Định dạng email không hợp lệ'],
    },
    matKhau: {
      type: String,
      required: [true, 'Mật khẩu không được để trống'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
      select: false,
    },
    vaiTro: {
      type: String,
      enum: {
        values: ['thi_sinh', 'giang_vien', 'admin'],
        message: 'Vai trò không hợp lệ (chỉ nhận: thi_sinh, giang_vien, admin)',
      },
      default: 'thi_sinh',
      index: true,
    },
    maSo: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    trangThai: {
      type: String,
      enum: {
        values: ['hoat_dong', 'bi_khoa'],
        message: 'Trạng thái tài khoản không hợp lệ',
      },
      default: 'hoat_dong',
    },
    anhDaiDien: {
      type: String,
      default: '',
    },
    maOTPDatLaiMatKhau: {
      type: String,
      default: null,
      select: false,
    },
    hanOTPDatLaiMatKhau: {
      type: Date,
      default: null,
      select: false,
    },
    soLanNhapSaiOTP: {
      type: Number,
      default: 0,
      select: false,
    },
  },
  {
    timestamps: true,
    collection: 'nguoidungs',
  }
);

luocDoNguoiDung.index({ hoTen: 'text', email: 'text', maSo: 'text' });

luocDoNguoiDung.pre('save', async function maHoaMatKhauTruocKhiLuu(next) {
  if (!this.isModified('matKhau')) {
    return next();
  }
  const chuoiMuoi = await bcrypt.genSalt(SO_VONG_MUOI_BCRYPT);
  this.matKhau = await bcrypt.hash(this.matKhau, chuoiMuoi);
  return next();
});

luocDoNguoiDung.methods.kiemTraMatKhau = async function kiemTraMatKhau(matKhauNhapVao) {
  return bcrypt.compare(matKhauNhapVao, this.matKhau);
};

luocDoNguoiDung.methods.xuatThongTinCongKhai = function xuatThongTinCongKhai() {
  return {
    _id: this._id,
    hoTen: this.hoTen,
    email: this.email,
    vaiTro: this.vaiTro,
    maSo: this.maSo,
    trangThai: this.trangThai,
    anhDaiDien: this.anhDaiDien,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const NguoiDung = mongoose.model('NguoiDung', luocDoNguoiDung);
