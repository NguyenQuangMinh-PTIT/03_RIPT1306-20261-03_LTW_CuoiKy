import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

export const TrangDangKy = () => {
  const { dangKy } = useXacThuc();
  const dieuHuong = useNavigate();

  const [hoTen, setHoTen] = useState('');
  const [maSo, setMaSo] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');
  const [loiForm, setLoiForm] = useState({});
  const [loiServer, setLoiServer] = useState('');
  const [dangXuLy, setDangXuLy] = useState(false);

  const xuLyDangKy = async (suKien) => {
    suKien.preventDefault();
    setLoiServer('');
    const loiMoi = {};

    if (!hoTen.trim() || hoTen.trim().length < 2) {
      loiMoi.hoTen = 'Họ và tên phải có tối thiểu 2 ký tự';
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      loiMoi.email = 'Địa chỉ email không đúng định dạng';
    }
    if (!matKhau || matKhau.length < 6) {
      loiMoi.matKhau = 'Mật khẩu phải tối thiểu 6 ký tự';
    }
    if (matKhau !== xacNhanMatKhau) {
      loiMoi.xacNhanMatKhau = 'Mật khẩu xác nhận không khớp';
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    setDangXuLy(true);
    try {
      await dangKy({
        hoTen: hoTen.trim(),
        maSo: maSo.trim().toUpperCase(),
        email: email.trim(),
        matKhau,
      });
      dieuHuong('/ky-thi', { replace: true });
    } catch (err) {
      setLoiServer(layThongBaoLoiAPI(err, 'Đăng ký tài khoản thất bại'));
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md py-6">
      <div className="overflow-hidden rounded-3xl border border-[#d6e2ec] bg-white shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-[#08345c] via-[#004fad] to-[#2f88b8] px-6 py-6 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#f4c758] backdrop-blur">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-black uppercase tracking-wide">
            Đăng ký tài khoản Thí sinh
          </h1>
          <p className="mt-1 text-xs text-sky-100">
            Tạo tài khoản để tham gia thi và lưu trữ kết quả học tập
          </p>
        </div>

        <div className="p-6 sm:p-8">

        <form onSubmit={xuLyDangKy} className="mt-6 space-y-4" noValidate>
          <ThongBaoLoi noiDung={loiServer} />

          <OChonNhapLieu
            id="dk-ho-ten"
            nhan="Họ và tên"
            batBuoc
            giaTri={hoTen}
            khiThayDoi={(e) => setHoTen(e.target.value)}
            goiY="Nguyễn Văn An"
            loi={loiForm.hoTen}
          />

          <OChonNhapLieu
            id="dk-ma-so"
            nhan="Mã sinh viên (Tùy chọn)"
            giaTri={maSo}
            khiThayDoi={(e) => setMaSo(e.target.value.toUpperCase())}
            goiY="VD: B22DCCN099"
          />

          <OChonNhapLieu
            id="dk-email"
            nhan="Địa chỉ Email"
            loai="email"
            batBuoc
            giaTri={email}
            khiThayDoi={(e) => setEmail(e.target.value)}
            goiY="sinhvien@ptit.edu.vn"
            loi={loiForm.email}
          />

          <OChonNhapLieu
            id="dk-mat-khau"
            nhan="Mật khẩu"
            loai="password"
            batBuoc
            giaTri={matKhau}
            khiThayDoi={(e) => setMatKhau(e.target.value)}
            goiY="Tối thiểu 6 ký tự"
            loi={loiForm.matKhau}
          />

          <OChonNhapLieu
            id="dk-xac-nhan-mk"
            nhan="Nhập lại mật khẩu"
            loai="password"
            batBuoc
            giaTri={xacNhanMatKhau}
            khiThayDoi={(e) => setXacNhanMatKhau(e.target.value)}
            goiY="Nhập lại giống mật khẩu trên"
            loi={loiForm.xacNhanMatKhau}
          />

          <NutBam loai="submit" bienThe="chinh" lopBoSung="w-full" dangXuLy={dangXuLy}>
            Tạo tài khoản
          </NutBam>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
          Đã có tài khoản?{' '}
          <Link to="/dang-nhap" className="font-bold text-[#004fad] hover:underline dark:text-sky-400">
            Đăng nhập
          </Link>
        </p>
        </div>
      </div>
    </section>
  );
};
