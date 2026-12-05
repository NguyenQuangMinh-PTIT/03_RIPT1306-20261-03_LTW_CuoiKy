import { Navigate, useLocation } from 'react-router-dom';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { TaiDuLieuCho } from './TaiDuLieuCho_UIUX.jsx';

export const TuyenDuongBaoVe = ({ children, vaiTroChoPhep = [] }) => {
  const { daDangNhap, nguoiDung, dangKhoiTaoPhien } = useXacThuc();
  const viTriHienTai = useLocation();

  if (dangKhoiTaoPhien) {
    return <TaiDuLieuCho thongDiep="Đang xác minh phiên đăng nhập..." toanManHinh />;
  }

  if (!daDangNhap || !nguoiDung) {
    return <Navigate to="/dang-nhap" replace state={{ tuTrang: viTriHienTai.pathname }} />;
  }

  if (vaiTroChoPhep.length > 0 && !vaiTroChoPhep.includes(nguoiDung.vaiTro)) {
    return <Navigate to="/" replace />;
  }

  return children;
};
