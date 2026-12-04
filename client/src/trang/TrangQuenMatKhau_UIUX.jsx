import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, MailCheck, ArrowLeft, RefreshCw } from 'lucide-react';
import {
  goiYeuCauQuenMatKhau,
  goiXacNhanDatLaiMatKhau,
} from '../dich_vu_api/XacThuc_DichVuAPI.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from '../thanh_phan/OChonNhapLieu_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

export const TrangQuenMatKhau = () => {
  const dieuHuong = useNavigate();

  const [buocHienTai, setBuocHienTai] = useState(1);
  const [email, setEmail] = useState('');
  const [maOTP, setMaOTP] = useState('');
  const [matKhauMoi, setMatKhauMoi] = useState('');
  const [xacNhanMatKhau, setXacNhanMatKhau] = useState('');

  const [loiForm, setLoiForm] = useState({});
  const [thongBao, setThongBao] = useState({ loai: 'thanh_cong', noiDung: '' });
  const [dangXuLy, setDangXuLy] = useState(false);
  const [demNguocGuiLai, setDemNguocGuiLai] = useState(0);

  // Bộ đếm ngược 30 giây chờ gửi lại mã OTP (có cleanup clearInterval)
  useEffect(() => {
    if (demNguocGuiLai <= 0) return undefined;
    const maHenGio = window.setInterval(() => {
      setDemNguocGuiLai((cu) => Math.max(0, cu - 1));
    }, 1000);
    return () => {
      window.clearInterval(maHenGio);
    };
  }, [demNguocGuiLai]);

  const xuLyGuiMaOTP = async (suKien) => {
    suKien?.preventDefault();
    setThongBao({ loai: 'thanh_cong', noiDung: '' });
    const emailChuan = email.trim();

    if (!emailChuan || !/^\S+@\S+\.\S+$/.test(emailChuan)) {
      setLoiForm({ email: 'Vui lòng nhập đúng định dạng email đã đăng ký' });
      return;
    }

    setLoiForm({});
    setDangXuLy(true);
    try {
      const phanHoi = await goiYeuCauQuenMatKhau({ email: emailChuan });
      setBuocHienTai(2);
      setDemNguocGuiLai(30);
      setThongBao({
        loai: phanHoi.duLieu?.daGuiEmailThat ? 'thanh_cong' : 'canh_bao',
        noiDung: phanHoi.thongBao,
      });
    } catch (err) {
      setThongBao({
        loai: 'loi',
        noiDung: layThongBaoLoiAPI(err, 'Không thể gửi mã xác minh'),
      });
    } finally {
      setDangXuLy(false);
    }
  };

  const xuLyDatLaiMatKhau = async (suKien) => {
    suKien.preventDefault();
    setThongBao({ loai: 'thanh_cong', noiDung: '' });
    const loiMoi = {};

    if (!/^\d{6}$/.test(maOTP.trim())) {
      loiMoi.maOTP = 'Mã OTP phải gồm đúng 6 chữ số';
    }
    if (!matKhauMoi || matKhauMoi.length < 6) {
      loiMoi.matKhauMoi = 'Mật khẩu mới phải có tối thiểu 6 ký tự';
    }
    if (matKhauMoi !== xacNhanMatKhau) {
      loiMoi.xacNhanMatKhau = 'Mật khẩu xác nhận không khớp';
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    setDangXuLy(true);
    try {
      const phanHoi = await goiXacNhanDatLaiMatKhau({
        email: email.trim(),
        maOTP: maOTP.trim(),
        matKhauMoi,
      });
      setThongBao({ loai: 'thanh_cong', noiDung: phanHoi.thongBao });
      window.setTimeout(() => {
        dieuHuong('/dang-nhap', { replace: true });
      }, 1500);
    } catch (err) {
      setThongBao({
        loai: 'loi',
        noiDung: layThongBaoLoiAPI(err, 'Đặt lại mật khẩu không thành công'),
      });
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <section className="mx-auto max-w-md py-6">
      <div className="overflow-hidden rounded-3xl border border-[#d6e2ec] bg-white shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900">
        <div className="bg-gradient-to-r from-[#08345c] via-[#004fad] to-[#2f88b8] px-6 py-6 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-[#f4c758] backdrop-blur">
            {buocHienTai === 1 ? (
              <KeyRound className="h-6 w-6" />
            ) : (
              <MailCheck className="h-6 w-6" />
            )}
          </div>
          <h1 className="mt-3 text-xl font-black uppercase tracking-wide">
            {buocHienTai === 1 ? 'Quên mật khẩu' : 'Xác minh mã OTP'}
          </h1>
          <p className="mt-1 text-xs text-sky-100">
            {buocHienTai === 1
              ? 'Nhập địa chỉ email tài khoản để nhận mã xác minh 6 chữ số'
              : `Nhập mã OTP đã gửi tới ${email.trim()} và đặt mật khẩu mới`}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <ThongBaoLoi
            noiDung={thongBao.noiDung}
            loai={thongBao.loai}
            lopBoSung="mb-4"
            khiDong={() => setThongBao({ loai: 'thanh_cong', noiDung: '' })}
          />

          {buocHienTai === 1 ? (
            <form onSubmit={xuLyGuiMaOTP} className="space-y-4" noValidate>
              <OChonNhapLieu
                id="qmk-email"
                nhan="Địa chỉ Email đã đăng ký"
                loai="email"
                batBuoc
                giaTri={email}
                khiThayDoi={(e) => setEmail(e.target.value)}
                goiY="nhap-email-cua-ban@gmail.com"
                loi={loiForm.email}
                autoComplete="email"
              />

              <NutBam loai="submit" bienThe="chinh" lopBoSung="w-full" dangXuLy={dangXuLy}>
                Gửi mã xác minh OTP
              </NutBam>
            </form>
          ) : (
            <form onSubmit={xuLyDatLaiMatKhau} className="space-y-4" noValidate>
              <OChonNhapLieu
                id="qmk-otp"
                nhan="Mã xác minh OTP (6 chữ số)"
                batBuoc
                maxLength={6}
                giaTri={maOTP}
                khiThayDoi={(e) => setMaOTP(e.target.value.replace(/\D/g, '').slice(0, 6))}
                goiY="VD: 482915"
                loi={loiForm.maOTP}
                inputMode="numeric"
              />

              <OChonNhapLieu
                id="qmk-mk-moi"
                nhan="Mật khẩu mới"
                loai="password"
                batBuoc
                giaTri={matKhauMoi}
                khiThayDoi={(e) => setMatKhauMoi(e.target.value)}
                goiY="Tối thiểu 6 ký tự"
                loi={loiForm.matKhauMoi}
                autoComplete="new-password"
              />

              <OChonNhapLieu
                id="qmk-xac-nhan"
                nhan="Nhập lại mật khẩu mới"
                loai="password"
                batBuoc
                giaTri={xacNhanMatKhau}
                khiThayDoi={(e) => setXacNhanMatKhau(e.target.value)}
                goiY="Nhập khớp mật khẩu mới"
                loi={loiForm.xacNhanMatKhau}
                autoComplete="new-password"
              />

              <NutBam loai="submit" bienThe="thanh_cong" lopBoSung="w-full" dangXuLy={dangXuLy}>
                Xác nhận đặt lại mật khẩu
              </NutBam>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setBuocHienTai(1);
                    setLoiForm({});
                  }}
                  className="font-semibold text-slate-500 hover:text-[#004fad] dark:text-slate-400"
                >
                  Đổi địa chỉ email khác
                </button>

                <button
                  type="button"
                  disabled={demNguocGuiLai > 0 || dangXuLy}
                  onClick={xuLyGuiMaOTP}
                  className="inline-flex items-center gap-1 font-bold text-[#004fad] hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-sky-400"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {demNguocGuiLai > 0 ? `Gửi lại mã (${demNguocGuiLai}s)` : 'Gửi lại mã OTP'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <Link
              to="/dang-nhap"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#004fad] hover:underline dark:text-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangQuenMatKhau (2-Step Email OTP Password Recovery Page)
 * - Chức năng: Luồng khôi phục mật khẩu 2 bước gồm gửi mã xác minh OTP 6 chữ số tới email thật và xác thực OTP để đặt lại mật khẩu mới (hỗ trợ đếm ngược gửi lại và nút hiện/ẩn mật khẩu).
 * - Kiến thức áp dụng: Controlled Multi-step Form, React useState, useEffect với cleanup (clearInterval cho bộ đếm gửi lại mã), React Router useNavigate, Async/Await.
 */
