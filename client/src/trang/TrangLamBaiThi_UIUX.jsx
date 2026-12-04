import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, CloudUpload, BookOpen } from 'lucide-react';
import {
  khoiTaoPhienThi,
  capNhatSoLanRoiTab,
  capNhatTrangThaiDongBo,
  xoaPhienThi,
  chuyenDoiPayloadTraLoi,
} from '../kho_redux/BaiThiDangLam_ReduxStore.js';
import {
  goiLayChiTietLuotThi,
  goiLuuNhapBaiThi,
  goiGhiNhanRoiTab,
  goiNopBaiThi,
} from '../dich_vu_api/LuotThi_DichVuAPI.js';
import { useCanhBaoRoiTab } from '../moc_tuy_chinh/useCanhBaoRoiTab_Hook.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { DongHoDemNguoc } from '../thanh_phan/DongHoDemNguoc_UIUX.jsx';
import { BangDieuHuongCauHoi } from '../thanh_phan/BangDieuHuongCauHoi_UIUX.jsx';
import { HienThiCauHoiThi } from '../thanh_phan/HienThiCauHoiThi_UIUX.jsx';
import { CanhBaoGianLan } from '../thanh_phan/CanhBaoGianLan_UIUX.jsx';
import { HopThoaiXacNhan } from '../thanh_phan/HopThoaiXacNhan_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';

export const TrangLamBaiThi = () => {
  const { luotThiId } = useParams();
  const dieuHuong = useNavigate();
  const dispatch = useDispatch();

  const {
    deThi,
    lanThiThu,
    danhSachCauHoi,
    dapAnDaChonTheoCau,
    cauDanhDauXemLai,
    thoiDiemHetHan,
    chenhLechThoiGianMs,
    soLanRoiTab,
    trangThaiDongBoNhap,
    coThayDoiChuaDongBo,
  } = useSelector((state) => state.baiThiDangLam);

  const [dangTaiDe, setDangTaiDe] = useState(true);
  const [loiTrang, setLoiTrang] = useState('');
  const [dangNopBai, setDangNopBai] = useState(false);
  const [moXacNhanNop, setMoXacNhanNop] = useState(false);
  const [moHopThoaiRoiTab, setMoHopThoaiRoiTab] = useState(false);

  const dangNopRef = useRef(false);
  const trangThaiBaiMoiNhatRef = useRef({
    danhSachCauHoi: [],
    dapAnDaChonTheoCau: {},
    cauDanhDauXemLai: {},
  });

  useEffect(() => {
    trangThaiBaiMoiNhatRef.current = {
      danhSachCauHoi,
      dapAnDaChonTheoCau,
      cauDanhDauXemLai,
    };
  }, [danhSachCauHoi, dapAnDaChonTheoCau, cauDanhDauXemLai]);

  // Nạp hoặc khôi phục lượt thi từ server (F5 giữ nguyên đề đã trộn, giữ nguyên giờ server & khôi phục nháp localStorage)
  useEffect(() => {
    let conHieuLuc = true;

    const taiPhienThi = async () => {
      setDangTaiDe(true);
      setLoiTrang('');
      try {
        const phanHoi = await goiLayChiTietLuotThi(luotThiId);
        const duLieu = phanHoi.duLieu;

        if (!conHieuLuc) return;

        if (duLieu.trangThai !== 'dang_lam') {
          dispatch(xoaPhienThi());
          dieuHuong(`/ket-qua/${luotThiId}`, { replace: true });
          return;
        }

        dispatch(khoiTaoPhienThi(duLieu));
      } catch (err) {
        if (conHieuLuc) {
          setLoiTrang(layThongBaoLoiAPI(err, 'Không thể tải bài thi'));
        }
      } finally {
        if (conHieuLuc) setDangTaiDe(false);
      }
    };

    taiPhienThi();
    return () => {
      conHieuLuc = false;
    };
  }, [luotThiId, dispatch, dieuHuong]);

  // Tự động đồng bộ nháp lên server sau khi thí sinh thay đổi đáp án (có cleanup clearTimeout)
  useEffect(() => {
    if (dangTaiDe || !coThayDoiChuaDongBo || dangNopBai || danhSachCauHoi.length === 0) {
      return undefined;
    }

    const maHenDongBo = window.setTimeout(async () => {
      try {
        dispatch(capNhatTrangThaiDongBo({ trangThai: 'dang_dong_bo' }));
        const payload = chuyenDoiPayloadTraLoi(
          trangThaiBaiMoiNhatRef.current.danhSachCauHoi,
          trangThaiBaiMoiNhatRef.current.dapAnDaChonTheoCau,
          trangThaiBaiMoiNhatRef.current.cauDanhDauXemLai
        );
        const phanHoi = await goiLuuNhapBaiThi(luotThiId, payload);
        dispatch(
          capNhatTrangThaiDongBo({
            trangThai: 'da_dong_bo',
            thoiDiem: phanHoi.duLieu?.thoiDiemDongBo || new Date().toISOString(),
          })
        );
      } catch {
        dispatch(capNhatTrangThaiDongBo({ trangThai: 'loi_dong_bo' }));
      }
    }, 3000);

    return () => {
      window.clearTimeout(maHenDongBo);
    };
  }, [coThayDoiChuaDongBo, dangTaiDe, dangNopBai, danhSachCauHoi.length, luotThiId, dispatch]);

  // Cảnh báo trình duyệt nếu thí sinh vô tình đóng tab khi đang làm bài (có cleanup removeEventListener)
  useEffect(() => {
    if (dangTaiDe || danhSachCauHoi.length === 0) return undefined;

    const xuLyTruocKhiThoat = (suKien) => {
      if (dangNopRef.current) return undefined;
      suKien.preventDefault();
      suKien.returnValue = '';
      return '';
    };

    window.addEventListener('beforeunload', xuLyTruocKhiThoat);
    return () => {
      window.removeEventListener('beforeunload', xuLyTruocKhiThoat);
    };
  }, [dangTaiDe, danhSachCauHoi.length]);

  // Phát hiện & ghi nhận rời tab trình duyệt (visibilitychange + cleanup bên trong custom hook)
  const xuLyPhatHienRoiTab = useCallback(
    async (lyDo) => {
      if (dangNopRef.current) return;
      setMoHopThoaiRoiTab(true);
      try {
        const phanHoi = await goiGhiNhanRoiTab(luotThiId, lyDo);
        if (phanHoi?.duLieu?.soLanRoiTab !== undefined) {
          dispatch(capNhatSoLanRoiTab(phanHoi.duLieu.soLanRoiTab));
        }
      } catch {
        // Giữ trải nghiệm làm bài không bị gián đoạn nếu mạng tạm chập chờn
      }
    },
    [luotThiId, dispatch]
  );

  useCanhBaoRoiTab({
    dangKichHoat: !dangTaiDe && !loiTrang && danhSachCauHoi.length > 0 && !dangNopBai,
    khiPhatHienRoiTab: xuLyPhatHienRoiTab,
  });

  // Nộp bài thi (hỗ trợ cả nộp thủ công và tự động nộp khi hết giờ)
  const thucHienNopBai = useCallback(
    async (tuDongNop = false) => {
      if (dangNopRef.current) return;
      dangNopRef.current = true;
      setDangNopBai(true);
      setMoXacNhanNop(false);
      setLoiTrang('');

      try {
        const payloadTraLoi = chuyenDoiPayloadTraLoi(
          trangThaiBaiMoiNhatRef.current.danhSachCauHoi,
          trangThaiBaiMoiNhatRef.current.dapAnDaChonTheoCau,
          trangThaiBaiMoiNhatRef.current.cauDanhDauXemLai
        );

        await goiNopBaiThi(luotThiId, {
          danhSachCauTraLoi: payloadTraLoi,
          tuDongNop,
        });

        dispatch(xoaPhienThi());
        dieuHuong(`/ket-qua/${luotThiId}`, { replace: true });
      } catch (err) {
        dangNopRef.current = false;
        setDangNopBai(false);
        setLoiTrang(layThongBaoLoiAPI(err, 'Không thể nộp bài thi'));
      }
    },
    [luotThiId, dispatch, dieuHuong]
  );

  const thongKeNopBai = useMemo(() => {
    let soDaLam = 0;
    let soXemLai = 0;
    danhSachCauHoi.forEach((cau) => {
      if ((dapAnDaChonTheoCau[cau._id] || []).length > 0) soDaLam += 1;
      if (cauDanhDauXemLai[cau._id]) soXemLai += 1;
    });
    return {
      tongSo: danhSachCauHoi.length,
      soDaLam,
      soChuaLam: danhSachCauHoi.length - soDaLam,
      soXemLai,
    };
  }, [danhSachCauHoi, dapAnDaChonTheoCau, cauDanhDauXemLai]);

  if (dangTaiDe) {
    return <TaiDuLieuCho thongDiep="Đang tải đề thi và đồng bộ đồng hồ máy chủ..." toanManHinh />;
  }

  if (loiTrang && danhSachCauHoi.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-8 space-y-4">
        <ThongBaoLoi noiDung={loiTrang} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Thanh thông tin phòng thi & đồng hồ đếm ngược chuẩn server */}
      <section className="sticky top-[74px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6e2ec] bg-white/95 px-4 py-3 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              {deThi?.maDe}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <BookOpen className="h-3.5 w-3.5" />
              {deThi?.monHoc?.tenMon} • Lần thi thứ {lanThiThu}
            </span>
          </div>
          <h1 className="mt-1 truncate text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
            {deThi?.tieuDe}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {/* Trạng thái lưu nháp tự động */}
          <div className="hidden items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 md:flex">
            {trangThaiDongBoNhap === 'dang_dong_bo' ? (
              <>
                <CloudUpload className="h-4 w-4 animate-bounce text-indigo-500" />
                <span>Đang đồng bộ nháp...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>Đã lưu nháp (F5 an toàn)</span>
              </>
            )}
          </div>

          <DongHoDemNguoc
            thoiDiemHetHan={thoiDiemHetHan}
            chenhLechThoiGianMs={chenhLechThoiGianMs}
            daTamDung={dangNopBai}
            khiHetGio={() => thucHienNopBai(true)}
          />
        </div>
      </section>

      <ThongBaoLoi noiDung={loiTrang} khiDong={() => setLoiTrang('')} />

      <CanhBaoGianLan
        soLanRoiTab={soLanRoiTab}
        hienThiHopThoai={moHopThoaiRoiTab}
        khiDongHopThoai={() => setMoHopThoaiRoiTab(false)}
      />

      {/* Bố cục 2 cột thích ứng: Câu hỏi (trái) + Bảng điều hướng (phải) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HienThiCauHoiThi />
        </div>
        <div className="lg:sticky lg:top-36 lg:col-span-4">
          <BangDieuHuongCauHoi
            dangNopBai={dangNopBai}
            khiYeuCauNopBai={() => setMoXacNhanNop(true)}
          />
        </div>
      </div>

      {/* Hộp thoại xác nhận nộp bài */}
      <HopThoaiXacNhan
        dangMo={moXacNhanNop}
        tieuDe="Xác nhận nộp bài thi?"
        noiDung="Sau khi nộp bài, máy chủ sẽ tiến hành chấm điểm ngay lập tức và bạn không thể sửa lại đáp án."
        nhanXacNhan="Nộp bài ngay"
        bienTheXacNhan="thanh_cong"
        dangXuLy={dangNopBai}
        khiDong={() => setMoXacNhanNop(false)}
        khiXacNhan={() => thucHienNopBai(false)}
      >
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-800/70">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Đã làm</p>
            <p className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {thongKeNopBai.soDaLam}/{thongKeNopBai.tongSo}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Chưa làm</p>
            <p className="mt-1 text-lg font-extrabold text-rose-600 dark:text-rose-400">
              {thongKeNopBai.soChuaLam}
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Xem lại</p>
            <p className="mt-1 text-lg font-extrabold text-amber-600 dark:text-amber-400">
              {thongKeNopBai.soXemLai}
            </p>
          </div>
        </div>
      </HopThoaiXacNhan>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangLamBaiThi (Live Exam Room Page Component)
 * - Chức năng: Phòng thi trực tuyến trung tâm kết hợp Redux Toolkit (quản lý câu chọn, đánh dấu xem lại, lưu nháp localStorage + server), đồng hồ chuẩn server (F5 không reset, hết giờ tự nộp) và giám sát rời tab (visibilitychange).
 * - Kiến thức áp dụng: React Router useParams & useNavigate, Redux Toolkit (useSelector, useDispatch), React Hooks (useState, useEffect cleanup, useRef, useMemo, useCallback), Custom Hook useCanhBaoRoiTab.
 */
