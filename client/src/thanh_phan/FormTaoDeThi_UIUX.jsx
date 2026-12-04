import { useState, useEffect, useMemo } from 'react';
import { X, Shuffle, ListChecks } from 'lucide-react';
import {
  goiLayDanhSachCauHoi,
  goiThongKeDoKhoTheoMon,
} from '../dich_vu_api/CauHoi_DichVuAPI.js';
import {
  chuyenSangInputDatetimeLocal,
  layNhanDoKho,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { OChonNhapLieu } from './OChonNhapLieu_UIUX.jsx';
import { NutBam } from './NutBam_UIUX.jsx';
import { ThongBaoLoi } from './ThongBaoLoi_UIUX.jsx';

export const FormTaoDeThi = ({
  dangMo,
  deThiDangSua = null,
  danhSachMonHoc = [],
  dangLuu = false,
  loiServer = '',
  khiDong,
  khiLuu,
}) => {
  const [tieuDe, setTieuDe] = useState('');
  const [maDe, setMaDe] = useState('');
  const [moTa, setMoTa] = useState('');
  const [monHoc, setMonHoc] = useState('');
  const [cheDoChonCauHoi, setCheDoChonCauHoi] = useState('thu_cong');
  const [coCauDoKho, setCoCauDoKho] = useState({ de: 3, trung_binh: 3, kho: 2 });
  const [danhSachIdChon, setDanhSachIdChon] = useState([]);
  const [tuKhoaLocCauHoi, setTuKhoaLocCauHoi] = useState('');
  const [thoiGianLamBai, setThoiGianLamBai] = useState('15');
  const [thoiGianMo, setThoiGianMo] = useState('');
  const [thoiGianDong, setThoiGianDong] = useState('');
  const [soLanThiToiDa, setSoLanThiToiDa] = useState('2');
  const [diemDat, setDiemDat] = useState('5');
  const [tronCauHoi, setTronCauHoi] = useState(true);
  const [tronDapAn, setTronDapAn] = useState(true);
  const [choPhepXemDapAn, setChoPhepXemDapAn] = useState(true);
  const [kichHoat, setKichHoat] = useState(true);

  const [nganHangMon, setNganHangMon] = useState([]);
  const [thongKeDoKho, setThongKeDoKho] = useState({ de: 0, trung_binh: 0, kho: 0, tongSo: 0 });
  const [dangTaiNganHang, setDangTaiNganHang] = useState(false);
  const [loiForm, setLoiForm] = useState({});

  useEffect(() => {
    if (!dangMo) return;
    setLoiForm({});
    setTuKhoaLocCauHoi('');

    if (deThiDangSua) {
      setTieuDe(deThiDangSua.tieuDe || '');
      setMaDe(deThiDangSua.maDe || '');
      setMoTa(deThiDangSua.moTa || '');
      setMonHoc(deThiDangSua.monHoc?._id || deThiDangSua.monHoc || '');
      setCheDoChonCauHoi(deThiDangSua.cheDoChonCauHoi || 'thu_cong');
      setCoCauDoKho({
        de: deThiDangSua.coCauDoKho?.de || 0,
        trung_binh: deThiDangSua.coCauDoKho?.trung_binh || 0,
        kho: deThiDangSua.coCauDoKho?.kho || 0,
      });
      setDanhSachIdChon(
        (deThiDangSua.danhSachCauHoi || []).map((ch) =>
          typeof ch === 'string' ? ch : ch._id
        )
      );
      setThoiGianLamBai(String(deThiDangSua.thoiGianLamBai ?? 15));
      setThoiGianMo(chuyenSangInputDatetimeLocal(deThiDangSua.thoiGianMo));
      setThoiGianDong(chuyenSangInputDatetimeLocal(deThiDangSua.thoiGianDong));
      setSoLanThiToiDa(String(deThiDangSua.soLanThiToiDa ?? 1));
      setDiemDat(String(deThiDangSua.diemDat ?? 5));
      setTronCauHoi(Boolean(deThiDangSua.tronCauHoi));
      setTronDapAn(Boolean(deThiDangSua.tronDapAn));
      setChoPhepXemDapAn(Boolean(deThiDangSua.choPhepXemDapAn));
      setKichHoat(deThiDangSua.kichHoat !== false);
    } else {
      const hienTai = new Date();
      const sau7Ngay = new Date(hienTai.getTime() + 7 * 24 * 60 * 60 * 1000);
      setTieuDe('');
      setMaDe('');
      setMoTa('');
      setMonHoc(danhSachMonHoc[0]?._id || '');
      setCheDoChonCauHoi('thu_cong');
      setCoCauDoKho({ de: 3, trung_binh: 3, kho: 2 });
      setDanhSachIdChon([]);
      setThoiGianLamBai('15');
      setThoiGianMo(chuyenSangInputDatetimeLocal(hienTai));
      setThoiGianDong(chuyenSangInputDatetimeLocal(sau7Ngay));
      setSoLanThiToiDa('2');
      setDiemDat('5');
      setTronCauHoi(true);
      setTronDapAn(true);
      setChoPhepXemDapAn(true);
      setKichHoat(true);
    }
  }, [dangMo, deThiDangSua, danhSachMonHoc]);

  // Tải danh sách câu hỏi và thống kê độ khó sẵn có mỗi khi đổi môn học
  useEffect(() => {
    if (!dangMo || !monHoc) return undefined;
    let conHieuLuc = true;

    const taiNganHangCuaMon = async () => {
      setDangTaiNganHang(true);
      try {
        const [phanHoiCauHoi, phanHoiThongKe] = await Promise.all([
          goiLayDanhSachCauHoi({ monHoc, gioiHan: 200 }),
          goiThongKeDoKhoTheoMon(monHoc),
        ]);
        if (conHieuLuc) {
          setNganHangMon(phanHoiCauHoi.duLieu?.danhSach || []);
          setThongKeDoKho(
            phanHoiThongKe.duLieu || { de: 0, trung_binh: 0, kho: 0, tongSo: 0 }
          );
        }
      } catch {
        if (conHieuLuc) {
          setNganHangMon([]);
          setThongKeDoKho({ de: 0, trung_binh: 0, kho: 0, tongSo: 0 });
        }
      } finally {
        if (conHieuLuc) setDangTaiNganHang(false);
      }
    };

    taiNganHangCuaMon();
    return () => {
      conHieuLuc = false;
    };
  }, [dangMo, monHoc]);

  const cauHoiHienThi = useMemo(() => {
    const tuKhoaChuan = tuKhoaLocCauHoi.trim().toLowerCase();
    if (!tuKhoaChuan) return nganHangMon;
    return nganHangMon.filter((ch) =>
      ch.noiDung.toLowerCase().includes(tuKhoaChuan)
    );
  }, [nganHangMon, tuKhoaLocCauHoi]);

  if (!dangMo) return null;

  const chuyenChonCauHoi = (idCau) => {
    setDanhSachIdChon((cu) =>
      cu.includes(idCau) ? cu.filter((id) => id !== idCau) : [...cu, idCau]
    );
  };

  const xuLyGuiForm = (suKien) => {
    suKien.preventDefault();
    const loiMoi = {};

    if (!tieuDe.trim() || tieuDe.trim().length < 3) {
      loiMoi.tieuDe = 'Tiêu đề đề thi phải tối thiểu 3 ký tự';
    }
    if (!monHoc) loiMoi.monHoc = 'Vui lòng chọn môn học';

    const phut = Number(thoiGianLamBai);
    if (Number.isNaN(phut) || phut < 1 || phut > 300) {
      loiMoi.thoiGianLamBai = 'Thời gian làm bài từ 1 đến 300 phút';
    }
    if (!thoiGianMo) loiMoi.thoiGianMo = 'Vui lòng chọn giờ mở đề';
    if (!thoiGianDong) loiMoi.thoiGianDong = 'Vui lòng chọn giờ đóng đề';
    if (thoiGianMo && thoiGianDong && new Date(thoiGianDong) <= new Date(thoiGianMo)) {
      loiMoi.thoiGianDong = 'Giờ đóng đề phải sau giờ mở đề';
    }

    if (cheDoChonCauHoi === 'thu_cong') {
      if (danhSachIdChon.length < 1) {
        loiMoi.cauHoi = 'Vui lòng tích chọn ít nhất 1 câu hỏi cho đề thi';
      }
    } else {
      const tongBoc =
        Number(coCauDoKho.de || 0) +
        Number(coCauDoKho.trung_binh || 0) +
        Number(coCauDoKho.kho || 0);
      if (tongBoc < 1) {
        loiMoi.cauHoi = 'Tổng số câu hỏi bốc ngẫu nhiên phải lớn hơn 0';
      } else if (
        Number(coCauDoKho.de) > thongKeDoKho.de ||
        Number(coCauDoKho.trung_binh) > thongKeDoKho.trung_binh ||
        Number(coCauDoKho.kho) > thongKeDoKho.kho
      ) {
        loiMoi.cauHoi = 'Số lượng yêu cầu vượt quá số câu hỏi hiện có trong ngân hàng của môn này';
      }
    }

    setLoiForm(loiMoi);
    if (Object.keys(loiMoi).length > 0) return;

    khiLuu({
      tieuDe: tieuDe.trim(),
      maDe: maDe.trim().toUpperCase(),
      moTa: moTa.trim(),
      monHoc,
      cheDoChonCauHoi,
      danhSachCauHoi: cheDoChonCauHoi === 'thu_cong' ? danhSachIdChon : [],
      coCauDoKho:
        cheDoChonCauHoi === 'ngau_nhien'
          ? {
              de: Number(coCauDoKho.de || 0),
              trung_binh: Number(coCauDoKho.trung_binh || 0),
              kho: Number(coCauDoKho.kho || 0),
            }
          : undefined,
      thoiGianLamBai: phut,
      thoiGianMo: new Date(thoiGianMo).toISOString(),
      thoiGianDong: new Date(thoiGianDong).toISOString(),
      soLanThiToiDa: Number(soLanThiToiDa) || 1,
      diemDat: Number(diemDat) || 5,
      tronCauHoi,
      tronDapAn,
      choPhepXemDapAn,
      kichHoat,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tieu-de-form-de-thi"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl thanh-cuon-dep dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 id="tieu-de-form-de-thi" className="text-lg font-bold text-slate-900 dark:text-white">
            {deThiDangSua ? 'Chỉnh sửa đề thi' : 'Tạo đề thi mới'}
          </h2>
          <button
            type="button"
            onClick={khiDong}
            aria-label="Đóng biểu mẫu đề thi"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={xuLyGuiForm} className="mt-5 space-y-4" noValidate>
          <ThongBaoLoi noiDung={loiServer} />

          <div className="grid gap-4 sm:grid-cols-3">
            <OChonNhapLieu
              id="dt-tieu-de"
              nhan="Tiêu đề đề thi"
              batBuoc
              lopBoSung="sm:col-span-2"
              giaTri={tieuDe}
              khiThayDoi={(e) => setTieuDe(e.target.value)}
              goiY="VD: Kiểm tra giữa kỳ Lập trình Web"
              loi={loiForm.tieuDe}
            />
            <OChonNhapLieu
              id="dt-ma-de"
              nhan="Mã đề (để trống tự sinh)"
              giaTri={maDe}
              khiThayDoi={(e) => setMaDe(e.target.value.toUpperCase())}
              goiY="VD: LTW2026"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <OChonNhapLieu
              id="dt-mon-hoc"
              nhan="Môn học"
              batBuoc
              giaTri={monHoc}
              khiThayDoi={(e) => {
                setMonHoc(e.target.value);
                setDanhSachIdChon([]);
              }}
              loi={loiForm.monHoc}
              danhSachChon={danhSachMonHoc.map((m) => ({
                giaTri: m._id,
                nhan: `${m.maMon} - ${m.tenMon}`,
              }))}
            />

            <div className="grid grid-cols-3 gap-2">
              <OChonNhapLieu
                id="dt-thoi-luong"
                nhan="Phút làm"
                loai="number"
                min="1"
                max="300"
                batBuoc
                giaTri={thoiGianLamBai}
                khiThayDoi={(e) => setThoiGianLamBai(e.target.value)}
                loi={loiForm.thoiGianLamBai}
              />
              <OChonNhapLieu
                id="dt-so-lan"
                nhan="Số lượt"
                loai="number"
                min="1"
                max="20"
                giaTri={soLanThiToiDa}
                khiThayDoi={(e) => setSoLanThiToiDa(e.target.value)}
              />
              <OChonNhapLieu
                id="dt-diem-dat"
                nhan="Điểm đạt"
                loai="number"
                step="0.5"
                min="0"
                max="10"
                giaTri={diemDat}
                khiThayDoi={(e) => setDiemDat(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <OChonNhapLieu
              id="dt-gio-mo"
              nhan="Thời gian mở đề"
              loai="datetime-local"
              batBuoc
              giaTri={thoiGianMo}
              khiThayDoi={(e) => setThoiGianMo(e.target.value)}
              loi={loiForm.thoiGianMo}
            />
            <OChonNhapLieu
              id="dt-gio-dong"
              nhan="Thời gian đóng đề"
              loai="datetime-local"
              batBuoc
              giaTri={thoiGianDong}
              khiThayDoi={(e) => setThoiGianDong(e.target.value)}
              loi={loiForm.thoiGianDong}
            />
          </div>

          <OChonNhapLieu
            id="dt-mo-ta"
            nhan="Mô tả / Hướng dẫn thi"
            laVungVanBan
            soDong={2}
            giaTri={moTa}
            khiThayDoi={(e) => setMoTa(e.target.value)}
            goiY="Ghi chú nội dung ôn tập hoặc quy chế phòng thi..."
          />

          {/* Chọn chế độ sinh đề */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Phương thức chọn câu hỏi (Ngân hàng hiện có: {thongKeDoKho.tongSo} câu)
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setCheDoChonCauHoi('thu_cong')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                    cheDoChonCauHoi === 'thu_cong'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  Chọn thủ công
                </button>
                <button
                  type="button"
                  onClick={() => setCheDoChonCauHoi('ngau_nhien')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                    cheDoChonCauHoi === 'ngau_nhien'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Bốc ngẫu nhiên theo độ khó
                </button>
              </div>
            </div>

            {cheDoChonCauHoi === 'ngau_nhien' ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <OChonNhapLieu
                  id="boc-de"
                  nhan={`Câu Dễ (tối đa ${thongKeDoKho.de})`}
                  loai="number"
                  min="0"
                  max={thongKeDoKho.de}
                  giaTri={coCauDoKho.de}
                  khiThayDoi={(e) =>
                    setCoCauDoKho((cu) => ({ ...cu, de: Math.max(0, Number(e.target.value)) }))
                  }
                />
                <OChonNhapLieu
                  id="boc-tb"
                  nhan={`Trung bình (tối đa ${thongKeDoKho.trung_binh})`}
                  loai="number"
                  min="0"
                  max={thongKeDoKho.trung_binh}
                  giaTri={coCauDoKho.trung_binh}
                  khiThayDoi={(e) =>
                    setCoCauDoKho((cu) => ({
                      ...cu,
                      trung_binh: Math.max(0, Number(e.target.value)),
                    }))
                  }
                />
                <OChonNhapLieu
                  id="boc-kho"
                  nhan={`Câu Khó (tối đa ${thongKeDoKho.kho})`}
                  loai="number"
                  min="0"
                  max={thongKeDoKho.kho}
                  giaTri={coCauDoKho.kho}
                  khiThayDoi={(e) =>
                    setCoCauDoKho((cu) => ({ ...cu, kho: Math.max(0, Number(e.target.value)) }))
                  }
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={tuKhoaLocCauHoi}
                    onChange={(e) => setTuKhoaLocCauHoi(e.target.value)}
                    placeholder="Lọc nhanh câu hỏi trong môn..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 sm:w-72"
                  />
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Đã chọn: {danhSachIdChon.length} câu
                  </span>
                </div>

                {dangTaiNganHang ? (
                  <p className="py-4 text-center text-xs text-slate-500">Đang tải ngân hàng câu hỏi...</p>
                ) : cauHoiHienThi.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">
                    Môn học này chưa có câu hỏi nào.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1 thanh-cuon-dep">
                    {cauHoiHienThi.map((ch) => {
                      const daTich = danhSachIdChon.includes(ch._id);
                      const { nhan, mau } = layNhanDoKho(ch.doKho);
                      return (
                        <label
                          key={ch._id}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-xs transition ${
                            daTich
                              ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/40'
                              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={daTich}
                            onChange={() => chuyenChonCauHoi(ch._id)}
                            className="mt-0.5 h-4 w-4 accent-indigo-600"
                          />
                          <span className="flex-1 text-slate-800 dark:text-slate-100">
                            {ch.noiDung}
                          </span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${mau}`}>
                            {nhan}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {loiForm.cauHoi && (
              <p role="alert" className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                {loiForm.cauHoi}
              </p>
            )}
          </div>

          {/* Tùy chọn nâng cao */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { id: 'opt-tron-cau', nhan: 'Trộn ngẫu nhiên thứ tự câu hỏi mỗi thí sinh', giaTri: tronCauHoi, doi: setTronCauHoi },
              { id: 'opt-tron-da', nhan: 'Trộn ngẫu nhiên thứ tự đáp án A/B/C/D', giaTri: tronDapAn, doi: setTronDapAn },
              { id: 'opt-xem-da', nhan: 'Cho phép xem đáp án đúng sau khi nộp bài', giaTri: choPhepXemDapAn, doi: setChoPhepXemDapAn },
              { id: 'opt-kich-hoat', nhan: 'Hiển thị công khai đề thi này', giaTri: kichHoat, doi: setKichHoat },
            ].map((tuyChon) => (
              <label
                key={tuyChon.id}
                htmlFor={tuyChon.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200"
              >
                <input
                  id={tuyChon.id}
                  type="checkbox"
                  checked={tuyChon.giaTri}
                  onChange={(e) => tuyChon.doi(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span>{tuyChon.nhan}</span>
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <NutBam bienThe="vien" khiNhan={khiDong} disabled={dangLuu}>
              Hủy
            </NutBam>
            <NutBam loai="submit" bienThe="chinh" dangXuLy={dangLuu}>
              {deThiDangSua ? 'Lưu thay đổi' : 'Tạo đề thi'}
            </NutBam>
          </div>
        </form>
      </div>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: FormTaoDeThi (Controlled Exam Creator/Editor Modal Component)
 * - Chức năng: Biểu mẫu tạo và sửa đề thi hỗ trợ đầy đủ 2 chế độ: chọn tay từng câu hỏi hoặc bốc ngẫu nhiên N câu theo cơ cấu Dễ/Trung bình/Khó, tự động nạp số lượng sẵn có theo môn.
 * - Kiến thức áp dụng: Controlled Form Validation, React useEffect (nạp ngân hàng theo môn có cờ unmount cleanup), useMemo lọc nhanh câu hỏi, Promise.all, Immutable State Updates.
 */
