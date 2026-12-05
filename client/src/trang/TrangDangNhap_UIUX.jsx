import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Sparkles } from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

const TAI_KHOAN_DEMO = [
  { nhan: 'Thí sinh', email: 'thisinh@ptit.edu.vn', matKhau: '123456' },
  { nhan: 'Giảng viên', email: 'giangvien@ptit.edu.vn', matKhau: '123456' },
  { nhan: 'Admin', email: 'admin@ptit.edu.vn', matKhau: '123456' },
];

export const TrangDangNhap = () => {
  const { dangNhap } = useXacThuc();
  const dieuHuong = useNavigate();
  const viTri = useLocation();
  const oEmailRef = useRef(null);

  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loiForm, setLoiForm] = useState({});
  const [loiServer, setLoiServer] = useState('');
  const [dangXuLy, setDangXuLy] = useState(false);

  useEffect(() => {
    oEmailRef.current?.focus();
  }, []);

  const xuLyGuiForm = async (suKien) => {
    suKien.preventDefault();
    setLoiServer('');
    const loiMoi = {};

    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      loiMoi.email = 'Vui lòng nhập địa chỉ email hợp lệ';
    }
    if (!matKhau || matKhau.length < 6) {
      loiMoi.matKhau = 'Mật khẩu phải có tối thiểu 6 ký tự';
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    setDangXuLy(true);
    try {
      const thongTin = await dangNhap({ email: email.trim(), matKhau });
      const trangDich =
        viTri.state?.tuTrang ||
        (thongTin.vaiTro === 'admin'
          ? '/admin/nguoi-dung'
          : thongTin.vaiTro === 'giang_vien'
            ? '/giang-vien/de-thi'
            : '/ky-thi');
      dieuHuong(trangDich, { replace: true });
    } catch (err) {
      setLoiServer(layThongBaoLoiAPI(err, 'Đăng nhập không thành công'));
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md py-6">
      <div className="overflow-hidden rounded-3xl border border-[#d6e2ec] bg-white shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-[#08345c] via-[#004fad] to-[#2f88b8] px-6 py-6 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#f4c758] backdrop-blur">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-black uppercase tracking-wide">
            Đăng nhập hệ thống
          </h1>
          <p className="mt-1 text-xs text-sky-100">
            Đăng nhập để tham gia thi, quản lý ngân hàng câu hỏi hoặc quản trị
          </p>
        </div>

        <div className="p-6 sm:p-8">

        <form onSubmit={xuLyGuiForm} className="mt-6 space-y-4" noValidate>
          <ThongBaoLoi noiDung={loiServer} />

          <OChonNhapLieu
            ref={oEmailRef}
            id="dn-email"
            nhan="Địa chỉ Email"
            loai="email"
            batBuoc
            giaTri={email}
            khiThayDoi={(e) => setEmail(e.target.value)}
            goiY="thisinh@ptit.edu.vn"
            loi={loiForm.email}
            autoComplete="email"
          />

          <OChonNhapLieu
            id="dn-mat-khau"
            nhan="Mật khẩu"
            loai="password"
            batBuoc
            giaTri={matKhau}
            khiThayDoi={(e) => setMatKhau(e.target.value)}
            goiY="Nhập mật khẩu..."
            loi={loiForm.matKhau}
            autoComplete="current-password"
          />

          <div className="flex justify-end">
            <Link
              to="/quen-mat-khau"
              className="text-xs font-bold text-[#004fad] hover:underline dark:text-sky-400"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <NutBam loai="submit" bienThe="chinh" lopBoSung="w-full" dangXuLy={dangXuLy}>
            Đăng nhập
          </NutBam>
        </form>

        <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
          <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Điền nhanh tài khoản Demo (Mật khẩu: 123456)
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {TAI_KHOAN_DEMO.map((tk) => (
              <button
                key={tk.email}
                type="button"
                onClick={() => {
                  setEmail(tk.email);
                  setMatKhau(tk.matKhau);
                  setLoiForm({});
                  setLoiServer('');
                }}
                className="rounded-lg border border-indigo-200 bg-white px-2 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-600 hover:text-white dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
              >
                {tk.nhan}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
          Chưa có tài khoản thí sinh?{' '}
          <Link to="/dang-ky" className="font-bold text-[#004fad] hover:underline dark:text-sky-400">
            Đăng ký ngay
          </Link>
        </p>
        </div>
      </div>
    </section>
  );
};
