import path from 'path';
import multer from 'multer';
import { LoiUngDung } from '../xu_ly_logic/LoiUngDung_Logic.js';

const DUOI_TEP_HOP_LE = ['.xlsx', '.xls', '.csv'];
const DUNG_LUONG_TOI_DA_BYTES = 5 * 1024 * 1024; // 5 MB

const boLocTepExcelCSV = (_req, tep, callback) => {
  const duoiTep = path.extname(tep.originalname || '').toLowerCase();
  if (!DUOI_TEP_HOP_LE.includes(duoiTep)) {
    return callback(
      new LoiUngDung(
        'Chỉ chấp nhận tệp định dạng Excel (.xlsx, .xls) hoặc CSV (.csv)',
        400,
        'DINH_DANG_TEP_KHONG_HOP_LE'
      )
    );
  }
  return callback(null, true);
};
/*
 * [GHI CHÚ HÀM]: boLocTepExcelCSV
 * - Chức năng: Kiểm tra phần mở rộng tệp tải lên phía server, từ chối ngay các định dạng ngoài .xlsx, .xls và .csv để đảm bảo an toàn upload.
 * - Kiến thức áp dụng: Multer fileFilter, Node.js path.extname, kiểm tra định dạng tệp ở phía Backend.
 */

const cauHinhMulter = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: DUNG_LUONG_TOI_DA_BYTES,
  },
  fileFilter: boLocTepExcelCSV,
});

export const taiLenMotTepExcel = cauHinhMulter.single('tepCauHoi');
