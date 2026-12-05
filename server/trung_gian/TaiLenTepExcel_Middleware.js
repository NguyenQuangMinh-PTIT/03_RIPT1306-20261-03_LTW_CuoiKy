import path from 'path';
import multer from 'multer';
import { LoiUngDung } from '../xu_ly_logic/LoiUngDung_Logic.js';

const DUOI_TEP_HOP_LE = ['.xlsx', '.xls', '.csv'];
const DUNG_LUONG_TOI_DA_BYTES = 5 * 1024 * 1024;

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

const cauHinhMulter = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: DUNG_LUONG_TOI_DA_BYTES,
  },
  fileFilter: boLocTepExcelCSV,
});

export const taiLenMotTepExcel = cauHinhMulter.single('tepCauHoi');
