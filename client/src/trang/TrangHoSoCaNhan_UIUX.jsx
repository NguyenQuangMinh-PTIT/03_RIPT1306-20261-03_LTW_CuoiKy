import { useState } from 'react';
import { UserCircle2, KeyRound } from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { goiCapNhatHoSo, goiDoiMatKhau } from '../dich_vu_api/XacThuc_DichVuAPI.js';
import { layNhanVaiTro, layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

export const TrangHoSoCaNhan = () => {
  const { nguoiDung, capNhatNguoiDungCucBo } = useXacThuc();

  const [hoTen, setHoTen] = useState(nguoiDung?.hoTen || '');
  const [maSo, setMaSo] = useState(nguoiDung?.maSo || '');
  const [dangLuuHoSo, setDangLuuHoSo] = useState(false);
  const [thongBaoHoSo, setThongBaoHoSo] = useState({ loai: 'thanh_cong', noiDung: '' });

  const [matKhauCu, setMatKhauCu] = useState('');
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhanMoi, setXacNhanMoi] = useState('');
  const [dangDoiMK, setDangDoiMK] = useState(false);
  const [thongBaoMK, setThongBaoMK] = useState({ loai: 'thanh_cong', noiDung: '' });

  const xuLyLuuHoSo = async (suKien) => {
    suKien.preventDefault();
    if (!hoTen.trim() || hoTen.trim().length < 2) {
      setThongBaoHoSo({ loai: 'loi', noiDung: 'Họ và tên tối thiểu 2 ký tự' });
      return;
    }

    setDangLuuHoSo(true);
    setThongBaoHoSo({ loai: 'thanh_cong', noiDung: '' });
    try {
      const phanHoi = await goiCapNhatHoSo({
        hoTen: hoTen.trim(),
        maSo: maSo.trim().toUpperCase(),
      });
      capNhatNguoiDungCucBo(phanHoi.duLieu);
      setThongBaoHoSo({ loai: 'thanh_cong', noiDung: 'Cập nhật hồ sơ thành công!' });
    } catch (err) {
      setThongBaoHoSo({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
    } finally {
      setDangLuuHoSo(false);
    }
  };

  const xuLyDoiMatKhau = async (suKien) => {
    suKien.preventDefault();
    if (!matKhauCu || matKhauMoi.length < 6) {
      setThongBaoMK({
        loai: 'loi',
        noiDung: 'Vui lòng nhập mật khẩu cũ và mật khẩu mới tối thiểu 6 ký tự',
      });
      return;
    }
    if (matKhauMoi !== xacNhanMoi) {
      setThongBaoMK({ loai: 'loi', noiDung: 'Xác nhận mật khẩu mới không khớp' });
      return;
    }

    setDangDoiMK(true);
    setThongBaoMK({ loai: 'thanh_cong', noiDung: '' });
    try {
      await goiDoiMatKhau({ matKhauCu, matKhauMoi });
      setMatKhauCu('');
      setMatKhauMoi('');
      setXacNhanMoi('');
      setThongBaoMK({ loai: 'thanh_cong', noiDung: 'Đổi mật khẩu thành công!' });
    } catch (err) {
      setThongBaoMK({ loai: 'loi', noiDung: layThongBaoLoiAPI(err) });
    } finally {
      setDangDoiMK(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Hồ sơ cá nhân</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Quản lý thông tin tài khoản và bảo mật mật khẩu của bạn
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="khoi-phan-vung-tuong-tac">
          <div className="mb-4 flex items-center gap-2.5">
            <UserCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Thông tin cơ bản</h2>
          </div>

          <form onSubmit={xuLyLuuHoSo} className="space-y-4">
            <ThongBaoLoi noiDung={thongBaoHoSo.noiDung} loai={thongBaoHoSo.loai} />

            <OChonNhapLieu
              id="hs-email"
              nhan="Email đăng nhập"
              giaTri={nguoiDung?.email || ''}
              disabled
            />

            <OChonNhapLieu
              id="hs-vai-tro"
              nhan="Vai trò hệ thống"
              giaTri={layNhanVaiTro(nguoiDung?.vaiTro)}
              disabled
            />

            <OChonNhapLieu
              id="hs-ho-ten"
              nhan="Họ và tên"
              batBuoc
              giaTri={hoTen}
              khiThayDoi={(e) => setHoTen(e.target.value)}
            />

            <OChonNhapLieu
              id="hs-ma-so"
              nhan="Mã số (MSSV / Mã GV)"
              giaTri={maSo}
              khiThayDoi={(e) => setMaSo(e.target.value.toUpperCase())}
            />

            <NutBam loai="submit" bienThe="chinh" dangXuLy={dangLuuHoSo}>
              Lưu thay đổi
            </NutBam>
          </form>
        </section>

        <section className="khoi-phan-vung-tuong-tac">
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Đổi mật khẩu</h2>
          </div>

          <form onSubmit={xuLyDoiMatKhau} className="space-y-4">
            <ThongBaoLoi noiDung={thongBaoMK.noiDung} loai={thongBaoMK.loai} />

            <OChonNhapLieu
              id="mk-cu"
              nhan="Mật khẩu hiện tại"
              loai="password"
              batBuoc
              giaTri={matKhauCu}
              khiThayDoi={(e) => setMatKhauCu(e.target.value)}
            />

            <OChonNhapLieu
              id="mk-moi"
              nhan="Mật khẩu mới"
              loai="password"
              batBuoc
              giaTri={matKhauMoi}
              khiThayDoi={(e) => setMatKhauMoi(e.target.value)}
              goiY="Tối thiểu 6 ký tự"
            />

            <OChonNhapLieu
              id="mk-xac-nhan"
              nhan="Xác nhận mật khẩu mới"
              loai="password"
              batBuoc
              giaTri={xacNhanMoi}
              khiThayDoi={(e) => setXacNhanMoi(e.target.value)}
            />

            <NutBam loai="submit" bienThe="vien" dangXuLy={dangDoiMK}>
              Cập nhật mật khẩu
            </NutBam>
          </form>
        </section>
      </div>
    </div>
  );
};
