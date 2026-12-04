import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, KeyRound, Filter } from 'lucide-react';
import { useXacThuc } from '../ngu_canh/XacThuc_Context.jsx';
import { useChongRungTimKiem } from '../moc_tuy_chinh/useChongRungTimKiem_Hook.js';
import { useGoiDuLieu } from '../moc_tuy_chinh/useGoiDuLieu_Hook.js';
import { goiLayDanhSachMonHoc } from '../dich_vu_api/MonHoc_DichVuAPI.js';
import { goiLayDanhSachDeThi } from '../dich_vu_api/DeThi_DichVuAPI.js';
import { goiBatDauHoacTiepTucThi } from '../dich_vu_api/LuotThi_DichVuAPI.js';
import { layThongBaoLoiAPI } from '../tien_ich/DinhDangDuLieu_Logic.js';
import { ThanhMonHocNhanh } from '../thanh_phan/ThanhMonHocNhanh_UIUX.jsx';
import { TieuDePhanMuc } from '../thanh_phan/TieuDePhanMuc_UIUX.jsx';
import { TheDeThi } from '../thanh_phan/TheDeThi_UIUX.jsx';
import { PhanTrang } from '../thanh_phan/PhanTrang_UIUX.jsx';
import { TaiDuLieuCho } from '../thanh_phan/TaiDuLieuCho_UIUX.jsx';
import { ThongBaoLoi } from '../thanh_phan/ThongBaoLoi_UIUX.jsx';
import { NutBam } from '../thanh_phan/NutBam_UIUX.jsx';
import { HopChonTuyChinh } from '../thanh_phan/HopChonTuyChinh_UIUX.jsx';

export const TrangDanhSachKyThi = () => {
  const { nguoiDung, daDangNhap } = useXacThuc();
  const dieuHuong = useNavigate();
  const [thamSoUrl] = useSearchParams();

  const [tuKhoa, setTuKhoa] = useState(() => thamSoUrl.get('tuKhoa') || '');
  const tuKhoaChongRung = useChongRungTimKiem(tuKhoa, 400);
  const [monHocLoc, setMonHocLoc] = useState(() => thamSoUrl.get('monHoc') || '');
  const [trangThaiLoc, setTrangThaiLoc] = useState('dang_mo');
  const [trang, setTrang] = useState(1);

  const [maDeVaoNhanh, setMaDeVaoNhanh] = useState('');
  const [dangVaoMa, setDangVaoMa] = useState(false);
  const [dangVaoThiId, setDangVaoThiId] = useState(null);
  const [loiHanhDong, setLoiHanhDong] = useState('');

  // Đồng bộ từ khóa khi người dùng tìm kiếm từ thanh Header phía trên
  useEffect(() => {
    const tuKhoaUrl = thamSoUrl.get('tuKhoa');
    if (tuKhoaUrl !== null) {
      setTuKhoa(tuKhoaUrl);
      setTrang(1);
    }
  }, [thamSoUrl]);

  const goiMonHoc = useCallback(() => goiLayDanhSachMonHoc({ gioiHan: 100 }), []);
  const { duLieu: phanHoiMon } = useGoiDuLieu(goiMonHoc, []);
  const danhSachMon = phanHoiMon?.duLieu?.danhSach || [];

  const goiDeThi = useCallback(
    () =>
      goiLayDanhSachDeThi({
        tuKhoa: tuKhoaChongRung,
        monHoc: monHocLoc,
        trangThai: trangThaiLoc,
        trang,
        gioiHan: 9,
      }),
    [tuKhoaChongRung, monHocLoc, trangThaiLoc, trang]
  );

  const { duLieu: phanHoiDe, dangTai, loi: loiTai } = useGoiDuLieu(goiDeThi, [
    tuKhoaChongRung,
    monHocLoc,
    trangThaiLoc,
    trang,
    nguoiDung?._id,
  ]);

  const danhSachDe = phanHoiDe?.duLieu?.danhSach || [];
  const phanTrang = phanHoiDe?.duLieu?.phanTrang || {
    trangHienTai: 1,
    tongSoTrang: 1,
    tongBanGhi: 0,
  };

  const xuLyVaoThiTuThe = async (deThi) => {
    setLoiHanhDong('');
    if (!daDangNhap) {
      dieuHuong('/dang-nhap');
      return;
    }
    if (deThi.luotDangLamId) {
      dieuHuong(`/lam-bai-thi/${deThi.luotDangLamId}`);
      return;
    }

    setDangVaoThiId(deThi._id);
    try {
      const phanHoi = await goiBatDauHoacTiepTucThi({ deThiId: deThi._id });
      dieuHuong(`/lam-bai-thi/${phanHoi.duLieu.luotThiId}`);
    } catch (err) {
      setLoiHanhDong(layThongBaoLoiAPI(err));
    } finally {
      setDangVaoThiId(null);
    }
  };

  const xuLyVaoBangMaDe = async (suKien) => {
    suKien.preventDefault();
    setLoiHanhDong('');
    if (!maDeVaoNhanh.trim()) {
      setLoiHanhDong('Vui lòng nhập mã đề thi cần vào');
      return;
    }
    if (!daDangNhap) {
      dieuHuong('/dang-nhap');
      return;
    }
    if (nguoiDung?.vaiTro !== 'thi_sinh') {
      setLoiHanhDong('Chức năng vào thi chỉ áp dụng cho tài khoản Thí sinh');
      return;
    }

    setDangVaoMa(true);
    try {
      const phanHoi = await goiBatDauHoacTiepTucThi({
        maDe: maDeVaoNhanh.trim().toUpperCase(),
      });
      dieuHuong(`/lam-bai-thi/${phanHoi.duLieu.luotThiId}`);
    } catch (err) {
      setLoiHanhDong(layThongBaoLoiAPI(err));
    } finally {
      setDangVaoMa(false);
    }
  };

  return (
    <div className="-mt-6 space-y-7">
      <ThanhMonHocNhanh
        danhSachMonHoc={danhSachMon}
        monHocDangChon={monHocLoc}
        khiChonMonHoc={(idMon) => {
          setMonHocLoc(idMon);
          setTrang(1);
        }}
      />

      {/* PHẦN 1: TIÊU ĐỀ & BỘ LỌC TÌM KIẾM + VÀO THI BẰNG MÃ ĐỀ */}
      <section aria-label="Tìm kiếm và vào thi bằng mã đề" className="khoi-phan-vung space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-black text-[#08345c] dark:text-white sm:text-2xl">
              Danh sách kỳ thi trắc nghiệm
            </h1>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-sm">
              Lọc theo môn học ở thanh phía trên, chọn trạng thái mở đề hoặc nhập trực tiếp mã đề
            </p>
          </div>

          <form onSubmit={xuLyVaoBangMaDe} className="flex w-full gap-2 sm:w-auto">
            <div className="relative flex-1 sm:w-52">
              <label htmlFor="nhap-ma-de-ky-thi" className="sr-only">
                Mã đề thi
              </label>
              <KeyRound className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#004fad]" />
              <input
                id="nhap-ma-de-ky-thi"
                type="text"
                value={maDeVaoNhanh}
                onChange={(e) => setMaDeVaoNhanh(e.target.value.toUpperCase())}
                placeholder="Nhập mã đề..."
                className="w-full rounded-full border border-[#c5d7e6] bg-[#f8fbfe] py-2 pl-10 pr-4 font-mono text-sm font-bold uppercase text-[#08345c] focus:border-[#004fad] focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <NutBam loai="submit" bienThe="cam" vienThuoc dangXuLy={dangVaoMa}>
              Vào thi
            </NutBam>
          </form>
        </div>

        <div className="grid gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <label htmlFor="tim-kiem-ky-thi" className="sr-only">
              Tìm kiếm đề thi theo tên hoặc mã đề
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="tim-kiem-ky-thi"
              type="text"
              value={tuKhoa}
              onChange={(e) => {
                setTuKhoa(e.target.value);
                setTrang(1);
              }}
              placeholder="Tìm theo tên đề thi, mô tả hoặc mã đề..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-900 focus:border-[#004fad] focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="sm:col-span-3">
            <HopChonTuyChinh
              id="loc-mon-hoc-ky-thi"
              ariaNhan="Lọc theo môn học"
              giaTri={monHocLoc}
              khiThayDoi={(giaTriMoi) => {
                setMonHocLoc(giaTriMoi);
                setTrang(1);
              }}
              danhSachChon={[
                { giaTri: '', nhan: 'Tất cả môn học' },
                ...danhSachMon.map((mon) => ({
                  giaTri: mon._id,
                  nhan: `${mon.maMon} — ${mon.tenMon}`,
                })),
              ]}
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-3">
            <Filter className="hidden h-4 w-4 shrink-0 text-[#004fad] dark:text-sky-400 sm:block" />
            <HopChonTuyChinh
              id="loc-trang-thai-ky-thi"
              ariaNhan="Lọc theo trạng thái thời gian"
              lopBoSung="flex-1"
              giaTri={trangThaiLoc}
              khiThayDoi={(giaTriMoi) => {
                setTrangThaiLoc(giaTriMoi);
                setTrang(1);
              }}
              danhSachChon={[
                { giaTri: 'dang_mo', nhan: 'Đang mở thi' },
                { giaTri: 'sap_mo', nhan: 'Sắp mở' },
                { giaTri: 'da_dong', nhan: 'Đã đóng' },
                { giaTri: '', nhan: 'Tất cả trạng thái' },
              ]}
            />
          </div>
        </div>
      </section>

      <ThongBaoLoi noiDung={loiHanhDong || loiTai} khiDong={() => setLoiHanhDong('')} />

      {/* PHẦN 2: KẾT QUẢ KỲ THI */}
      <section aria-label="Kết quả kỳ thi" className="khoi-phan-vung">
        <TieuDePhanMuc
          tieuDe={
            trangThaiLoc === 'dang_mo'
              ? 'Kỳ thi đang mở'
              : trangThaiLoc === 'sap_mo'
                ? 'Kỳ thi sắp mở'
                : trangThaiLoc === 'da_dong'
                  ? 'Kỳ thi đã kết thúc'
                  : 'Tất cả kỳ thi'
          }
          moTa={`Tìm thấy ${phanTrang.tongBanGhi} đề thi phù hợp — di chuột vào từng thẻ để xem nổi bật`}
        />

        {dangTai ? (
          <TaiDuLieuCho thongDiep="Đang tải danh sách kỳ thi..." />
        ) : danhSachDe.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#c5d7e6] bg-[#f8fbfe] p-12 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            Không tìm thấy kỳ thi nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {danhSachDe.map((deThi) => (
                <TheDeThi
                  key={deThi._id}
                  deThi={deThi}
                  vaiTro={nguoiDung?.vaiTro || ''}
                  dangVaoThiId={dangVaoThiId}
                  khiBatDauThi={xuLyVaoThiTuThe}
                  khiXemThongKe={(id) => dieuHuong(`/giang-vien/de-thi/${id}/thong-ke`)}
                />
              ))}
            </div>

            <PhanTrang
              trangHienTai={phanTrang.trangHienTai}
              tongSoTrang={phanTrang.tongSoTrang}
              tongBanGhi={phanTrang.tongBanGhi}
              khiChuyenTrang={setTrang}
            />
          </>
        )}
      </section>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: TrangDanhSachKyThi (LMS360-Styled Exam Catalog Page)
 * - Chức năng: Danh sách kỳ thi chia rõ 2 khu vực (Bộ lọc & Vào thi bằng mã đề / Lưới thẻ đề thi nổi), tích hợp thanh chọn môn bám dính và đồng bộ từ khóa từ thanh tìm kiếm Header.
 * - Kiến thức áp dụng: React Router useSearchParams & useNavigate, Custom Hooks (useChongRungTimKiem, useGoiDuLieu), Composition với ThanhMonHocNhanh & TieuDePhanMuc.
 */
