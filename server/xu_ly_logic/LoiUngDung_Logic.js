export class LoiUngDung extends Error {
  constructor(thongBao, maTrangThai = 500, maLoi = 'LOI_HE_THONG', chiTietLoi = null) {
    super(thongBao);
    this.name = 'LoiUngDung';
    this.maTrangThai = maTrangThai;
    this.maLoi = maLoi;
    this.chiTietLoi = chiTietLoi;
    this.laLoiNghiepVu = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const bocBatLoiAsync = (hamDieuKhien) => (req, res, next) => {
  Promise.resolve(hamDieuKhien(req, res, next)).catch(next);
};
