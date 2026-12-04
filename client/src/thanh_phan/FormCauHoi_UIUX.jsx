import { useState, useEffect } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { OChonNhapLieu } from './OChonNhapLieu_UIUX.jsx';
import { NutBam } from './NutBam_UIUX.jsx';
import { ThongBaoLoi } from './ThongBaoLoi_UIUX.jsx';

const taoDapAnMacDinh = () => [
  { maTam: 'a', noiDung: '', laDapAnDung: true },
  { maTam: 'b', noiDung: '', laDapAnDung: false },
  { maTam: 'c', noiDung: '', laDapAnDung: false },
  { maTam: 'd', noiDung: '', laDapAnDung: false },
];
/*
 * [GHI CHÚ HÀM]: taoDapAnMacDinh
 * - Chức năng: Khởi tạo mảng 4 phương án trả lời trống với khóa ổn định (maTam) khi Giảng viên tạo câu hỏi mới.
 * - Kiến thức áp dụng: Pure Factory Function, Stable React Keys không phụ thuộc index khi thêm/xóa phương án động.
 */

export const FormCauHoi = ({
  dangMo,
  cauHoiDangSua = null,
  danhSachMonHoc = [],
  dangLuu = false,
  loiServer = '',
  khiDong,
  khiLuu,
}) => {
  const [monHoc, setMonHoc] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [loaiCauHoi, setLoaiCauHoi] = useState('mot_dap_an');
  const [doKho, setDoKho] = useState('trung_binh');
  const [diem, setDiem] = useState('1');
  const [giaiThich, setGiaiThich] = useState('');
  const [danhSachDapAn, setDanhSachDapAn] = useState(taoDapAnMacDinh);
  const [loiForm, setLoiForm] = useState({});

  useEffect(() => {
    if (!dangMo) return;
    setLoiForm({});

    if (cauHoiDangSua) {
      setMonHoc(cauHoiDangSua.monHoc?._id || cauHoiDangSua.monHoc || '');
      setNoiDung(cauHoiDangSua.noiDung || '');
      setLoaiCauHoi(cauHoiDangSua.loaiCauHoi || 'mot_dap_an');
      setDoKho(cauHoiDangSua.doKho || 'trung_binh');
      setDiem(String(cauHoiDangSua.diem ?? 1));
      setGiaiThich(cauHoiDangSua.giaiThich || '');
      setDanhSachDapAn(
        (cauHoiDangSua.danhSachDapAn || []).map((da, chiSo) => ({
          _id: da._id,
          maTam: da._id || `tam_${chiSo}_${Date.now()}`,
          noiDung: da.noiDung || '',
          laDapAnDung: Boolean(da.laDapAnDung),
        }))
      );
    } else {
      setMonHoc(danhSachMonHoc[0]?._id || '');
      setNoiDung('');
      setLoaiCauHoi('mot_dap_an');
      setDoKho('trung_binh');
      setDiem('1');
      setGiaiThich('');
      setDanhSachDapAn(taoDapAnMacDinh());
    }
  }, [dangMo, cauHoiDangSua, danhSachMonHoc]);

  if (!dangMo) return null;

  const doiLoaiCauHoi = (loaiMoi) => {
    setLoaiCauHoi(loaiMoi);
    if (loaiMoi === 'mot_dap_an') {
      // Nếu chuyển về 1 đáp án đúng, giữ lại đúng 1 phương án đúng đầu tiên
      let daCoDung = false;
      setDanhSachDapAn((cu) =>
        cu.map((da) => {
          if (da.laDapAnDung && !daCoDung) {
            daCoDung = true;
            return { ...da, laDapAnDung: true };
          }
          return { ...da, laDapAnDung: false };
        })
      );
    }
  };

  const capNhatNoiDungDapAn = (maTam, giaTri) => {
    setDanhSachDapAn((cu) =>
      cu.map((da) => (da.maTam === maTam ? { ...da, noiDung: giaTri } : da))
    );
  };

  const chonDapAnDung = (maTam) => {
    setDanhSachDapAn((cu) =>
      cu.map((da) => {
        if (loaiCauHoi === 'mot_dap_an') {
          return { ...da, laDapAnDung: da.maTam === maTam };
        }
        return da.maTam === maTam ? { ...da, laDapAnDung: !da.laDapAnDung } : da;
      })
    );
  };

  const themPhuongAn = () => {
    if (danhSachDapAn.length >= 6) return;
    setDanhSachDapAn((cu) => [
      ...cu,
      { maTam: `tam_${Date.now()}_${Math.random()}`, noiDung: '', laDapAnDung: false },
    ]);
  };

  const xoaPhuongAn = (maTam) => {
    if (danhSachDapAn.length <= 2) return;
    setDanhSachDapAn((cu) => cu.filter((da) => da.maTam !== maTam));
  };

  const xuLyGuiForm = (suKien) => {
    suKien.preventDefault();
    const loiMoi = {};

    if (!monHoc) loiMoi.monHoc = 'Vui lòng chọn môn học';
    if (!noiDung.trim() || noiDung.trim().length < 5) {
      loiMoi.noiDung = 'Nội dung câu hỏi phải tối thiểu 5 ký tự';
    }
    const diemSo = Number(diem);
    if (Number.isNaN(diemSo) || diemSo < 0.25 || diemSo > 10) {
      loiMoi.diem = 'Điểm câu hỏi phải từ 0.25 đến 10';
    }
    if (danhSachDapAn.some((da) => !da.noiDung.trim())) {
      loiMoi.danhSachDapAn = 'Không được để trống nội dung của bất kỳ phương án nào';
    } else {
      const soDung = danhSachDapAn.filter((da) => da.laDapAnDung).length;
      if (loaiCauHoi === 'mot_dap_an' && soDung !== 1) {
        loiMoi.danhSachDapAn = 'Câu hỏi 1 đáp án phải chọn đúng 1 đáp án đúng';
      }
      if (loaiCauHoi === 'nhieu_dap_an' && soDung < 1) {
        loiMoi.danhSachDapAn = 'Câu hỏi nhiều đáp án phải chọn ít nhất 1 đáp án đúng';
      }
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    khiLuu({
      monHoc,
      noiDung: noiDung.trim(),
      loaiCauHoi,
      doKho,
      diem: diemSo,
      giaiThich: giaiThich.trim(),
      danhSachDapAn: danhSachDapAn.map((da) => ({
        ...(da._id ? { _id: da._id } : {}),
        noiDung: da.noiDung.trim(),
        laDapAnDung: da.laDapAnDung,
      })),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tieu-de-form-cau-hoi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl thanh-cuon-dep dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 id="tieu-de-form-cau-hoi" className="text-lg font-bold text-slate-900 dark:text-white">
            {cauHoiDangSua ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới vào ngân hàng'}
          </h2>
          <button
            type="button"
            onClick={khiDong}
            aria-label="Đóng biểu mẫu"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={xuLyGuiForm} className="mt-5 space-y-4" noValidate>
          <ThongBaoLoi noiDung={loiServer} />

          <div className="grid gap-4 sm:grid-cols-2">
            <OChonNhapLieu
              id="ch-mon-hoc"
              nhan="Môn học"
              batBuoc
              giaTri={monHoc}
              khiThayDoi={(e) => setMonHoc(e.target.value)}
              loi={loiForm.monHoc}
              danhSachChon={[
                { giaTri: '', nhan: '-- Chọn môn học --' },
                ...danhSachMonHoc.map((m) => ({
                  giaTri: m._id,
                  nhan: `${m.maMon} - ${m.tenMon}`,
                })),
              ]}
            />

            <OChonNhapLieu
              id="ch-do-kho"
              nhan="Độ khó"
              batBuoc
              giaTri={doKho}
              khiThayDoi={(e) => setDoKho(e.target.value)}
              danhSachChon={[
                { giaTri: 'de', nhan: 'Dễ' },
                { giaTri: 'trung_binh', nhan: 'Trung bình' },
                { giaTri: 'kho', nhan: 'Khó' },
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <OChonNhapLieu
              id="ch-loai"
              nhan="Loại câu hỏi"
              batBuoc
              giaTri={loaiCauHoi}
              khiThayDoi={(e) => doiLoaiCauHoi(e.target.value)}
              danhSachChon={[
                { giaTri: 'mot_dap_an', nhan: 'Một đáp án đúng (Radio)' },
                { giaTri: 'nhieu_dap_an', nhan: 'Nhiều đáp án đúng (Checkbox)' },
              ]}
            />

            <OChonNhapLieu
              id="ch-diem"
              nhan="Điểm câu hỏi"
              loai="number"
              step="0.25"
              min="0.25"
              max="10"
              batBuoc
              giaTri={diem}
              khiThayDoi={(e) => setDiem(e.target.value)}
              loi={loiForm.diem}
            />
          </div>

          <OChonNhapLieu
            id="ch-noi-dung"
            nhan="Nội dung câu hỏi"
            batBuoc
            laVungVanBan
            soDong={3}
            giaTri={noiDung}
            khiThayDoi={(e) => setNoiDung(e.target.value)}
            goiY="Nhập nội dung câu hỏi rõ ràng..."
            loi={loiForm.noiDung}
          />

          {/* Khu vực phương án động */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Danh sách phương án ({danhSachDapAn.length}/6) — Tích chọn đáp án đúng
                <span className="ml-1 text-rose-500">*</span>
              </span>
              {danhSachDapAn.length < 6 && (
                <button
                  type="button"
                  onClick={themPhuongAn}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm phương án
                </button>
              )}
            </div>

            {danhSachDapAn.map((da, chiSo) => (
              <div key={da.maTam} className="flex items-center gap-2.5">
                <input
                  type={loaiCauHoi === 'nhieu_dap_an' ? 'checkbox' : 'radio'}
                  name="dap_an_dung_form"
                  checked={da.laDapAnDung}
                  onChange={() => chonDapAnDung(da.maTam)}
                  aria-label={`Đánh dấu phương án ${chiSo + 1} là đáp án đúng`}
                  className="h-4 w-4 shrink-0 accent-emerald-600"
                />
                <input
                  type="text"
                  value={da.noiDung}
                  onChange={(e) => capNhatNoiDungDapAn(da.maTam, e.target.value)}
                  placeholder={`Nội dung phương án ${String.fromCharCode(65 + chiSo)}...`}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                    da.laDapAnDung
                      ? 'border-emerald-400 focus:ring-emerald-200 dark:border-emerald-700'
                      : 'border-slate-300 focus:ring-indigo-200 dark:border-slate-700'
                  }`}
                />
                {danhSachDapAn.length > 2 && (
                  <button
                    type="button"
                    onClick={() => xoaPhuongAn(da.maTam)}
                    aria-label={`Xóa phương án ${chiSo + 1}`}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}

            {loiForm.danhSachDapAn && (
              <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {loiForm.danhSachDapAn}
              </p>
            )}
          </div>

          <OChonNhapLieu
            id="ch-giai-thich"
            nhan="Giải thích đáp án (hiển thị cho thí sinh sau khi nộp bài)"
            laVungVanBan
            soDong={2}
            giaTri={giaiThich}
            khiThayDoi={(e) => setGiaiThich(e.target.value)}
            goiY="Tùy chọn: giải thích ngắn gọn vì sao đáp án đó đúng..."
          />

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <NutBam bienThe="vien" khiNhan={khiDong} disabled={dangLuu}>
              Hủy
            </NutBam>
            <NutBam loai="submit" bienThe="chinh" dangXuLy={dangLuu}>
              {cauHoiDangSua ? 'Lưu cập nhật' : 'Thêm câu hỏi'}
            </NutBam>
          </div>
        </form>
      </div>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: FormCauHoi (Controlled Modal Form Component)
 * - Chức năng: Biểu mẫu kiểm soát (Controlled Form) thêm/sửa câu hỏi hỗ trợ thêm bớt phương án động (2-6 đáp án), chuyển đổi câu 1/nhiều đáp án và kiểm tra tính hợp lệ trước khi gửi server.
 * - Kiến thức áp dụng: Controlled Form Validation, Immutable Array Updates (map/filter/spread), React useEffect đồng bộ dữ liệu sửa, Stable Key (maTam).
 */
