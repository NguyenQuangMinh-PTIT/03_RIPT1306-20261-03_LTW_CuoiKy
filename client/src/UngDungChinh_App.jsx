import { Routes, Route } from 'react-router-dom';
import { BoCucChinh } from './thanh_phan/BoCucChinh_UIUX.jsx';
import { TuyenDuongBaoVe } from './thanh_phan/TuyenDuongBaoVe_UIUX.jsx';

import { TrangChu } from './trang/TrangChu_UIUX.jsx';
import { TrangDangNhap } from './trang/TrangDangNhap_UIUX.jsx';
import { TrangDangKy } from './trang/TrangDangKy_UIUX.jsx';
import { TrangQuenMatKhau } from './trang/TrangQuenMatKhau_UIUX.jsx';
import { TrangDanhSachKyThi } from './trang/TrangDanhSachKyThi_UIUX.jsx';
import { TrangLamBaiThi } from './trang/TrangLamBaiThi_UIUX.jsx';
import { TrangKetQuaBaiThi } from './trang/TrangKetQuaBaiThi_UIUX.jsx';
import { TrangLichSuThi } from './trang/TrangLichSuThi_UIUX.jsx';
import { TrangNganHangCauHoi } from './trang/TrangNganHangCauHoi_UIUX.jsx';
import { TrangQuanLyDeThi } from './trang/TrangQuanLyDeThi_UIUX.jsx';
import { TrangThongKeDeThi } from './trang/TrangThongKeDeThi_UIUX.jsx';
import { TrangQuanLyNguoiDung } from './trang/TrangQuanLyNguoiDung_UIUX.jsx';
import { TrangQuanLyMonHoc } from './trang/TrangQuanLyMonHoc_UIUX.jsx';
import { TrangHoSoCaNhan } from './trang/TrangHoSoCaNhan_UIUX.jsx';
import { TrangKhongTimThay404 } from './trang/TrangKhongTimThay404_UIUX.jsx';

export const UngDungChinh = () => {
  return (
    <Routes>
      {/* Nested Routes dùng chung layout <BoCucChinh /> có <Outlet /> */}
      <Route path="/" element={<BoCucChinh />}>
        <Route index element={<TrangChu />} />
        <Route path="dang-nhap" element={<TrangDangNhap />} />
        <Route path="dang-ky" element={<TrangDangKy />} />
        <Route path="quen-mat-khau" element={<TrangQuenMatKhau />} />
        <Route path="ky-thi" element={<TrangDanhSachKyThi />} />

        {/* Tuyến dành cho người dùng đã đăng nhập */}
        <Route
          path="ho-so"
          element={
            <TuyenDuongBaoVe>
              <TrangHoSoCaNhan />
            </TuyenDuongBaoVe>
          }
        />

        {/* Tuyến dành riêng cho Thí sinh */}
        <Route
          path="lam-bai-thi/:luotThiId"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['thi_sinh']}>
              <TrangLamBaiThi />
            </TuyenDuongBaoVe>
          }
        />
        <Route
          path="lich-su-thi"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['thi_sinh']}>
              <TrangLichSuThi />
            </TuyenDuongBaoVe>
          }
        />

        {/* Xem kết quả bài thi: Thí sinh xem bài mình, Giảng viên/Admin xem bài thí sinh */}
        <Route
          path="ket-qua/:luotThiId"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['thi_sinh', 'giang_vien', 'admin']}>
              <TrangKetQuaBaiThi />
            </TuyenDuongBaoVe>
          }
        />

        {/* Tuyến phân hệ Giảng viên & Admin */}
        <Route
          path="giang-vien/cau-hoi"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['giang_vien', 'admin']}>
              <TrangNganHangCauHoi />
            </TuyenDuongBaoVe>
          }
        />
        <Route
          path="giang-vien/de-thi"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['giang_vien', 'admin']}>
              <TrangQuanLyDeThi />
            </TuyenDuongBaoVe>
          }
        />
        <Route
          path="giang-vien/de-thi/:deThiId/thong-ke"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['giang_vien', 'admin']}>
              <TrangThongKeDeThi />
            </TuyenDuongBaoVe>
          }
        />

        {/* Tuyến phân hệ Quản trị viên (Admin) */}
        <Route
          path="admin/nguoi-dung"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['admin']}>
              <TrangQuanLyNguoiDung />
            </TuyenDuongBaoVe>
          }
        />
        <Route
          path="admin/mon-hoc"
          element={
            <TuyenDuongBaoVe vaiTroChoPhep={['admin']}>
              <TrangQuanLyMonHoc />
            </TuyenDuongBaoVe>
          }
        />

        {/* Trang 404 bắt mọi URL không tồn tại */}
        <Route path="*" element={<TrangKhongTimThay404 />} />
      </Route>
    </Routes>
  );
};
/*
 * [GHI CHÚ HÀM]: UngDungChinh (Main SPA Router Component)
 * - Chức năng: Định nghĩa toàn bộ sơ đồ điều hướng SPA gồm Nested Routes (<Outlet />), 3 Dynamic Routes (:luotThiId, :deThiId), phân quyền theo vai trò qua TuyenDuongBaoVe (<Navigate />) và trang 404.
 * - Kiến thức áp dụng: React Router v6 (Routes, Route, Nested Outlet, Dynamic Params, Protected Route Guard, 404 Wildcard).
 */
