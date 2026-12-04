import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { HopChonTuyChinh } from './HopChonTuyChinh_UIUX.jsx';

export const OChonNhapLieu = forwardRef(function OChonNhapLieu(
  {
    id,
    nhan,
    loai = 'text',
    giaTri,
    khiThayDoi,
    loi = '',
    batBuoc = false,
    goiY = '',
    laVungVanBan = false,
    soDong = 3,
    danhSachChon = null,
    lopBoSung = '',
    disabled = false,
    ...thuocTinhKhac
  },
  ref
) {
  const [hienMatKhau, setHienMatKhau] = useState(false);
  const laOMatKhau = loai === 'password';
  const loaiThucTe = laOMatKhau && hienMatKhau ? 'text' : loai;

  if (Array.isArray(danhSachChon)) {
    return (
      <HopChonTuyChinh
        id={id}
        nhan={nhan}
        giaTri={giaTri}
        khiThayDoi={(giaTriMoi) => khiThayDoi?.({ target: { value: giaTriMoi } })}
        danhSachChon={danhSachChon}
        goiY={goiY || 'Chọn một tùy chọn...'}
        loi={loi}
        batBuoc={batBuoc}
        disabled={disabled}
        lopBoSung={lopBoSung}
      />
    );
  }

  const lopChungInput = `w-full rounded-xl border px-3.5 py-2 text-sm transition-colors bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 ${
    loi
      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-200 dark:focus:ring-rose-900/50'
      : 'border-slate-300 dark:border-slate-700 focus:border-[#004fad] focus:ring-sky-200 dark:focus:border-sky-400 dark:focus:ring-sky-900/50'
  }`;

  return (
    <div className={`space-y-1.5 ${lopBoSung}`}>
      {nhan && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          {nhan}
          {batBuoc && <span className="ml-1 text-rose-500" aria-hidden="true">*</span>}
        </label>
      )}

      {laVungVanBan ? (
        <textarea
          ref={ref}
          id={id}
          rows={soDong}
          value={giaTri}
          onChange={khiThayDoi}
          placeholder={goiY}
          disabled={disabled}
          aria-invalid={Boolean(loi)}
          className={lopChungInput}
          {...thuocTinhKhac}
        />
      ) : laOMatKhau ? (
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={loaiThucTe}
            value={giaTri}
            onChange={khiThayDoi}
            placeholder={goiY}
            disabled={disabled}
            aria-invalid={Boolean(loi)}
            className={`${lopChungInput} pr-10`}
            {...thuocTinhKhac}
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => setHienMatKhau((cu) => !cu)}
            aria-label={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            title={hienMatKhau ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition-colors hover:text-[#004fad] focus:outline-none disabled:opacity-40 dark:hover:text-sky-400"
          >
            {hienMatKhau ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      ) : (
        <input
          ref={ref}
          id={id}
          type={loai}
          value={giaTri}
          onChange={khiThayDoi}
          placeholder={goiY}
          disabled={disabled}
          aria-invalid={Boolean(loi)}
          className={lopChungInput}
          {...thuocTinhKhac}
        />
      )}

      {loi && (
        <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {loi}
        </p>
      )}
    </div>
  );
});
/*
 * [GHI CHÚ HÀM]: OChonNhapLieu (Reusable Controlled Input Component)
 * - Chức năng: Thành phần nhập liệu ngữ nghĩa gắn chặt <label htmlFor> với input/textarea/select, hỗ trợ hiển thị lỗi kiểm tra dữ liệu (validation) rõ ràng và aria-invalid.
 * - Kiến thức áp dụng: HTML ngữ nghĩa (label + htmlFor + role="alert"), Controlled Component Pattern, ES6 Destructuring + Rest Props, ổn định key cho option.
 */
