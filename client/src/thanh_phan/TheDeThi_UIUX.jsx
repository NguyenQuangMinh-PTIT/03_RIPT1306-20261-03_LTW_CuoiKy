import {
  Clock,
  BookOpen,
  Calendar,
  HelpCircle,
  Play,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  UserCheck,
} from 'lucide-react';
import {
  dinhDangNgayGioVN,
  layNhanTrangThaiDeThi,
} from '../tien_ich/DinhDangDuLieu_Logic.js';
import { NutBam } from './NutBam_UIUX.jsx';

export const TheDeThi = ({
  deThi,
  vaiTro = '',
  dangVaoThiId = null,
  khiBatDauThi,
  khiXemThongKe,
}) => {
  const { nhan, mau } = layNhanTrangThaiDeThi(deThi.trangThaiThoiGian);
  const dangMo = deThi.trangThaiThoiGian === 'dang_mo';
  const conLuot = (deThi.soLuotDaDungCuaToi || 0) < (deThi.soLanThiToiDa || 1);
  const coPhienDangLam = Boolean(deThi.luotDangLamId);
  const laQuanLy = ['giang_vien', 'admin'].includes(vaiTro);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#d6e2ec] bg-white shadow-theNhe the-noi-len dark:border-slate-800 dark:bg-slate-900">
      <div className="relative bg-gradient-to-br from-[#c8f4f9] via-[#e3f8fc] to-[#f4fcff] px-5 pb-6 pt-4 dark:from-[#0b2a47] dark:via-[#0f385c] dark:to-[#134670]">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#08345c] px-3 py-1 font-mono text-xs font-extrabold tracking-wider text-white shadow-sm">
            {deThi.maDe}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${mau}`}>
            {nhan}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#004fad] shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 dark:bg-slate-900 dark:text-sky-300">
            <FileCheck2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold uppercase tracking-wide text-[#004fad] dark:text-sky-300">
              {deThi.monHoc?.tenMon || 'Chưa gắn môn'}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#08345c] dark:text-slate-200">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 dark:bg-slate-900/60">
                <Clock className="h-3.5 w-3.5 text-[#004fad] dark:text-sky-400" />
                {deThi.thoiGianLamBai} phút
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 dark:bg-slate-900/60">
                <HelpCircle className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                {deThi.soLuongCauHoi} câu
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-[#08345c] transition-colors group-hover:text-[#004fad] dark:text-white dark:group-hover:text-sky-300">
            {deThi.tieuDe}
          </h3>

          {deThi.moTa && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {deThi.moTa}
            </p>
          )}

          {deThi.nguoiTao?.hoTen && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <UserCheck className="h-3.5 w-3.5 text-[#2f88b8]" />
              GV: {deThi.nguoiTao.hoTen}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3">
          {vaiTro === 'thi_sinh' && (
            <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
              <span className="text-slate-500 dark:text-slate-400">
                Lượt thi:{' '}
                <strong className="text-[#08345c] dark:text-white">
                  {deThi.soLuotDaDungCuaToi || 0}/{deThi.soLanThiToiDa}
                </strong>
              </span>
              {deThi.diemCaoNhatCuaToi !== null && deThi.diemCaoNhatCuaToi !== undefined && (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Cao nhất: {deThi.diemCaoNhatCuaToi}
                </span>
              )}
            </div>
          )}

          {laQuanLy ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Đã nộp: <strong className="text-[#08345c] dark:text-white">{deThi.tongLuotNop || 0}</strong> lượt
              </span>
              <NutBam
                bienThe="cam"
                kichThuoc="nho"
                vienThuoc
                khiNhan={() => khiXemThongKe?.(deThi._id)}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Phổ điểm
              </NutBam>
            </div>
          ) : (
            <NutBam
              bienThe={coPhienDangLam ? 'thanh_cong' : dangMo && conLuot ? 'cam' : 'phu'}
              vienThuoc
              lopBoSung="w-full"
              dangXuLy={dangVaoThiId === deThi._id}
              disabled={!dangMo || (!conLuot && !coPhienDangLam)}
              khiNhan={() => khiBatDauThi?.(deThi)}
            >
              <Play className="h-4 w-4" />
              {coPhienDangLam
                ? 'Tiếp tục làm bài'
                : !dangMo
                  ? nhan
                  : !conLuot
                    ? 'Đã hết lượt thi'
                    : 'Vào làm bài ngay'}
            </NutBam>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 bg-[#08345c] px-4 py-2.5 text-[11px] font-semibold text-sky-100 dark:bg-[#051c33]">
        <span className="inline-flex items-center gap-1.5 truncate">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#f4c758]" />
          <span className="truncate">{deThi.monHoc?.maMon || 'EXAM'}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-sky-200/90">
          <Calendar className="h-3 w-3 text-[#7dc2f0]" />
          Đóng: {dinhDangNgayGioVN(deThi.thoiGianDong)}
        </span>
      </div>
    </article>
  );
};
