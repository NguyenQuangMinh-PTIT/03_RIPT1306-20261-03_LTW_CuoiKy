import mongoose from 'mongoose';

const luocDoDapAn = new mongoose.Schema(
  {
    noiDung: {
      type: String,
      required: [true, 'Nội dung đáp án không được để trống'],
      trim: true,
    },
    laDapAnDung: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { _id: true }
);

const luocDoCauHoi = new mongoose.Schema(
  {
    monHoc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MonHoc',
      required: [true, 'Câu hỏi phải thuộc một môn học'],
      index: true,
    },
    nguoiTao: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NguoiDung',
      required: [true, 'Thiếu thông tin giảng viên tạo câu hỏi'],
      index: true,
    },
    noiDung: {
      type: String,
      required: [true, 'Nội dung câu hỏi không được để trống'],
      trim: true,
      minlength: [5, 'Nội dung câu hỏi tối thiểu 5 ký tự'],
    },
    loaiCauHoi: {
      type: String,
      enum: {
        values: ['mot_dap_an', 'nhieu_dap_an'],
        message: 'Loại câu hỏi phải là mot_dap_an hoặc nhieu_dap_an',
      },
      default: 'mot_dap_an',
      index: true,
    },
    doKho: {
      type: String,
      enum: {
        values: ['de', 'trung_binh', 'kho'],
        message: 'Độ khó phải là de, trung_binh hoặc kho',
      },
      default: 'trung_binh',
      index: true,
    },
    danhSachDapAn: {
      type: [luocDoDapAn],
      validate: {
        validator: function kiemTraDanhSachDapAnHopLe(danhSach) {
          if (!Array.isArray(danhSach) || danhSach.length < 2) {
            return false;
          }
          const soDapAnDung = danhSach.filter((dapAn) => dapAn.laDapAnDung).length;
          if (this.loaiCauHoi === 'mot_dap_an') {
            return soDapAnDung === 1;
          }
          return soDapAnDung >= 1;
        },
        message:
          'Câu hỏi phải có ít nhất 2 đáp án; câu hỏi 1 đáp án chỉ có đúng 1 đáp án đúng, câu nhiều đáp án có ít nhất 1 đáp án đúng',
      },
    },
    giaiThich: {
      type: String,
      trim: true,
      default: '',
    },
    diem: {
      type: Number,
      default: 1,
      min: [0.25, 'Điểm câu hỏi tối thiểu là 0.25'],
      max: [10, 'Điểm câu hỏi tối đa là 10'],
    },
    kichHoat: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'cauhois',
  }
);
/*
 * [GHI CHÚ HÀM]: kiemTraDanhSachDapAnHopLe (Mongoose custom validator)
 * - Chức năng: Ràng buộc toàn vẹn dữ liệu ở tầng Schema — đảm bảo mọi câu hỏi có từ 2 đáp án trở lên và số đáp án đúng khớp với loại câu hỏi (1 đáp án hay nhiều đáp án).
 * - Kiến thức áp dụng: Mongoose Embedded Subdocument (luocDoDapAn), Custom Validator, Array.prototype.filter, toàn vẹn dữ liệu CSDL NoSQL.
 */

luocDoCauHoi.index({ monHoc: 1, doKho: 1, kichHoat: 1 });

export const CauHoi = mongoose.model('CauHoi', luocDoCauHoi);
