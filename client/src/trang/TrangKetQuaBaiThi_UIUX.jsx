import { useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  ShieldAlert,
  ArrowLeft,
  Info,
} from 'lucide-react';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import { goiLayChiTietLuotThi } from '../dich_vu_api/LuotThi_DichVuAPI.js';
import {
  dinhDangNgayGioVN,
  dinhDangThoiLuongGiay,
  layNhanDoKho,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

const CHU_CAI = ['A', 'B', 'C', 'D', 'E', 'F'];

export const TrangKetQuaBaiThi = () => {
  const { luotThiId } = useParams();

  const goiChiTiet = useCallback(() => goiLayChiTietLuotThi(luotThiId), [luotThiId]);
  const { duLieu: phanHoi, dangTai, loi } = useGoiDuLieu(goiChiTiet, [luotThiId]);

  if (dangTai) {
    return <TaiDuLieuCho thongDiep="Đang tải kết quả và chi tiết đáp án..." toanManHinh />;
  }

  if (loi || !phanHoi?.duLieu) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 py-8">
        <ThongBaoLoi noiDung={loi || 'Không tìm thấy kết quả bài thi'} />
        <Link to="/ky-thi" className="text-sm font-semibold text-indigo-600 hover:underline">
          ← Quay lại danh sách kỳ thi
        </Link>
      </div>
    );
  }

  const ketQua = phanHoi.duLieu;
  const chiTietCauHoi = ketQua.chiTietCauHoi || [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/lich-su-thi"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Lịch sử thi
        </Link>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Nộp lúc: <strong>{dinhDangNgayGioVN(ketQua.thoiDiemNopBai)}</strong>
        </span>
      </div>

      {/* Thẻ tổng kết điểm số */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div
          className={`px-6 py-7 text-white sm:px-8 ${
            ketQua.datYeuCau
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
              : 'bg-gradient-to-r from-rose-600 to-orange-600'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase">
                {ketQua.deThi?.maDe} • Lần thi thứ {ketQua.lanThiThu}
                {ketQua.trangThai === 'het_gio_tu_nop' ? ' • Tự động nộp khi hết giờ' : ''}
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold">{ketQua.deThi?.tieuDe}</h1>
              <p className="mt-1 text-sm text-white/90">
                Thí sinh: <strong>{ketQua.thiSinh?.hoTen}</strong>
                {ketQua.thiSinh?.maSo ? ` (${ketQua.thiSinh.maSo})` : ''} • Môn:{' '}
                {ketQua.deThi?.monHoc?.tenMon}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl bg-white/15 px-6 py-4 text-center backdrop-blur">
              <Award className="h-9 w-9 text-amber-200" />
              <div>
                <p className="text-xs font-semibold uppercase text-white/85">Điểm số</p>
                <p className="text-4xl font-black leading-none">{ketQua.diemSo}</p>
                <p className="mt-1 text-xs font-bold">
                  {ketQua.datYeuCau ? 'ĐẠT YÊU CẦU' : 'CHƯA ĐẠT'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 divide-y divide-slate-100 text-center dark:divide-slate-800 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Số câu đúng</p>
            <p className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {ketQua.soCauDung} / {ketQua.tongSoCau}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Tỷ lệ chính xác</p>
            <p className="mt-1 text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
              {ketQua.tongSoCau > 0
                ? Math.round((ketQua.soCauDung / ketQua.tongSoCau) * 100)
                : 0}
              %
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Thời gian làm</p>
            <p className="mt-1 inline-flex items-center gap-1 font-mono text-lg font-bold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-sky-500" />
              {dinhDangThoiLuongGiay(ketQua.thoiGianLamThucTeGiay)}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Số lần rời tab</p>
            <p
              className={`mt-1 inline-flex items-center gap-1 text-lg font-extrabold ${
                ketQua.soLanRoiTab > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {ketQua.soLanRoiTab > 0 && <ShieldAlert className="h-4 w-4" />}
              {ketQua.soLanRoiTab}
            </p>
          </div>
        </div>
      </section>

      {/* Chi tiết từng câu hỏi & đáp án */}
      <section aria-label="Chi tiết bài làm" className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Chi tiết đáp án bài làm ({chiTietCauHoi.length} câu)
        </h2>

        {!ketQua.choPhepXemDapAn && (
          <ThongBaoLoi
            loai="canh_bao"
            noiDung="Giảng viên đã tắt chế độ hiển thị đáp án đúng cho đề thi này. Bạn chỉ xem được câu đã chọn và trạng thái đúng/sai."
          />
        )}

        {chiTietCauHoi.map((cau) => {
          const { nhan: nhanDoKho, mau: mauDoKho } = layNhanDoKho(cau.doKho);
          return (
            <article
              key={cau._id}
              className={`rounded-2xl border bg-white p-5 shadow-theNhe the-noi-len dark:bg-slate-900 ${
                cau.dungHaySai
                  ? 'border-emerald-200 dark:border-emerald-900/60'
                  : 'border-rose-200 dark:border-rose-900/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                    Câu {cau.soThuTu}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${mauDoKho}`}>
                    {nhanDoKho}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${
                    cau.dungHaySai
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {cau.dungHaySai ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Trả lời đúng (+{cau.diemDatDuoc}đ)
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" />
                      Trả lời sai (0đ)
                    </>
                  )}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base">
                {cau.noiDung}
              </p>

              <ul className="mt-4 space-y-2">
                {cau.danhSachDapAn.map((dapAn, idx) => {
                  const daChon = cau.dapAnDaChon.includes(dapAn._id);
                  const laDung = Boolean(dapAn.laDapAnDung);

                  let lopKhung =
                    'border-slate-200 bg-slate-50/70 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300';
                  if (ketQua.choPhepXemDapAn && laDung) {
                    lopKhung =
                      'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200';
                  } else if (daChon && !laDung) {
                    lopKhung =
                      'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200';
                  }

                  return (
                    <li
                      key={dapAn._id}
                      className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${lopKhung}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className="font-bold">{CHU_CAI[idx] || idx + 1}.</span>
                        <span>{dapAn.noiDung}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-xs font-bold">
                        {daChon && (
                          <span className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] text-white">
                            Bạn chọn
                          </span>
                        )}
                        {ketQua.choPhepXemDapAn && laDung && (
                          <span className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] text-white">
                            Đáp án đúng
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {ketQua.choPhepXemDapAn && cau.giaiThich && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <p>
                    <strong>Giải thích:</strong> {cau.giaiThich}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangKetQuaBaiThi (Exam Result & Answer Review Page)
 * - Chức năng: Hiển thị điểm số, tỷ lệ đúng, thời gian làm bài, số lần rời tab và bảng đối chiếu chi tiết từng câu hỏi kèm giải thích đáp án sau khi nộp bài.
 * - Kiến thức áp dụng: React Router Dynamic Route (useParams :luotThiId), Custom Hook (useGoiDuLieu), Semantic HTML (<article>, <ul>/<li>), Stable Keys (_id).
 */
