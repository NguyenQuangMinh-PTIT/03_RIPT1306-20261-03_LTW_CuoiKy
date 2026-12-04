import mongoose from 'mongoose';

const luocDoCoCauDoKho = new mongoose.Schema(
  {
    de: { type: Number, default: 0, min: 0 },
    trung_binh: { type: Number, default: 0, min: 0 },
    kho: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const luocDoDeThi = new mongoose.Schema(
  {
    tieuDe: {
      type: String,
      required: [true, 'Tiêu đề đề thi không được để trống'],
      trim: true,
      minlength: [3, 'Tiêu đề đề thi tối thiểu 3 ký tự'],
      maxlength: [200, 'Tiêu đề đề thi tối đa 200 ký tự'],
    },
    moTa: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Mô tả đề thi tối đa 1000 ký tự'],
    },
    maDe: {
      type: String,
      required: [true, 'Mã đề thi không được để trống'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: [3, 'Mã đề tối thiểu 3 ký tự'],
      maxlength: [30, 'Mã đề tối đa 30 ký tự'],
    },
    monHoc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MonHoc',
      required: [true, 'Đề thi phải gắn với một môn học'],
      index: true,
    },
    nguoiTao: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Thiếu thông tin giảng viên tạo đề'],
      index: true,
    },
    cheDoChonCauHoi: {
      type: String,
      enum: {
        values: ['thu_cong', 'ngau_nhien'],
        message: 'Chế độ chọn câu hỏi phải là thu_cong hoặc ngau_nhien',
      },
      default: 'thu_cong',
    },
    coCauDoKho: {
      type: luocDoCoCauDoKho,
      default: () => ({ de: 0, trung_binh: 0, kho: 0 }),
    },
    danhSachCauHoi: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'CauHoi',
        },
      ],
      validate: {
        validator: function kiemTraCoItNhatMotCauHoi(danhSach) {
          return Array.isArray(danhSach) && danhSach.length >= 1;
        },
        message: 'Đề thi phải có ít nhất 1 câu hỏi',
      },
    },
    thoiGianLamBai: {
      type: Number,
      required: [true, 'Thời gian làm bài (phút) không được để trống'],
      min: [1, 'Thời gian làm bài tối thiểu 1 phút'],
      max: [300, 'Thời gian làm bài tối đa 300 phút'],
    },
    thoiGianMo: {
      type: Date,
      required: [true, 'Thời gian mở đề không được để trống'],
      index: true,
    },
    thoiGianDong: {
      type: Date,
      required: [true, 'Thời gian đóng đề không được để trống'],
      index: true,
      validate: {
        validator: function kiemTraThoiGianDongSauThoiGianMo(giaTriDong) {
          return !this.thoiGianMo || giaTriDong > this.thoiGianMo;
        },
        message: 'Thời gian đóng đề phải sau thời gian mở đề',
      },
    },
    soLanThiToiDa: {
      type: Number,
      default: 1,
      min: [1, 'Số lần thi tối đa phải ít nhất là 1'],
      max: [20, 'Số lần thi tối đa không vượt quá 20'],
    },
    tronCauHoi: {
      type: Boolean,
      default: true,
    },
    tronDapAn: {
      type: Boolean,
      default: true,
    },
    choPhepXemDapAn: {
      type: Boolean,
      default: true,
    },
    diemDat: {
      type: Number,
      default: 5,
      min: [0, 'Điểm đạt tối thiểu là 0'],
      max: [10, 'Điểm đạt tối đa là 10'],
    },
    kichHoat: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'dethis',
  }
);
/*
 * [GHI CHÚ HÀM]: kiemTraCoItNhatMotCauHoi & kiemTraThoiGianDongSauThoiGianMo (Mongoose custom validators)
 * - Chức năng: Đảm bảo đề thi luôn có ít nhất 1 câu hỏi hợp lệ và mốc thời gian đóng đề phải lớn hơn mốc thời gian mở đề.
 * - Kiến thức áp dụng: Mongoose Schema Validation, ObjectId Reference (ref: 'CauHoi', 'MonHoc', 'NguoiDung'), Embedded Subdocument (coCauDoKho).
 */

luocDoDeThi.methods.layTrangThaiThoiGian = function layTrangThaiThoiGian(thoiDiemHienTai = new Date()) {
  if (!this.kichHoat) {
    return 'tam_an';
  }
  if (thoiDiemHienTai < this.thoiGianMo) {
    return 'sap_mo';
  }
  if (thoiDiemHienTai > this.thoiGianDong) {
    return 'da_dong';
  }
  return 'dang_mo';
};
/*
 * [GHI CHÚ HÀM]: layTrangThaiThoiGian (Mongoose instance method)
 * - Chức năng: Tính toán trạng thái hiện hành của kỳ thi (dang_mo, sap_mo, da_dong, tam_an) dựa trên đồng hồ máy chủ.
 * - Kiến thức áp dụng: Mongoose Schema Methods, ES6 Default Parameter, so sánh đối tượng Date theo thời gian server.
 */

export const DeThi = mongoose.model('DeThi', luocDoDeThi);
