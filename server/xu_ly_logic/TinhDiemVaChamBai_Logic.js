const chuanHoaTapId = (danhSachId = []) => {
  const tapKhongTrung = new Set(
    danhSachId
      .filter((giaTri) => giaTri !== null && giaTri !== undefined && giaTri !== '')
      .map((giaTri) => giaTri.toString())
  );
  return [...tapKhongTrung].sort();
};
/*
 * [GHI CHÚ HÀM]: chuanHoaTapId
 * - Chức năng: Chuẩn hóa danh sách mã định danh đáp án thành mảng chuỗi duy nhất đã sắp xếp tăng dần để so sánh tập hợp chính xác cho cả câu 1 đáp án và nhiều đáp án.
 * - Kiến thức áp dụng: ES6 Set (loại bỏ trùng lặp), Spread Operator, Array.prototype.filter/map/sort, Default Parameter.
 */

export const soSanhDapAnCauHoi = (cauHoi, dapAnDaChon = []) => {
  const danhSachDungChuan = chuanHoaTapId(
    cauHoi.danhSachDapAn
      .filter((dapAn) => dapAn.laDapAnDung)
      .map((dapAn) => dapAn._id)
  );
  const danhSachChonChuan = chuanHoaTapId(dapAnDaChon);

  if (danhSachChonChuan.length === 0) {
    return false;
  }

  if (danhSachDungChuan.length !== danhSachChonChuan.length) {
    return false;
  }

  return danhSachDungChuan.every((idDung, chiSo) => idDung === danhSachChonChuan[chiSo]);
};
/*
 * [GHI CHÚ HÀM]: soSanhDapAnCauHoi
 * - Chức năng: Chấm đúng/sai cho từng câu hỏi ở phía server (hỗ trợ cả câu 1 đáp án đúng và câu nhiều đáp án đúng — phải chọn đủ và chính xác các đáp án đúng).
 * - Kiến thức áp dụng: ES6 Arrow Function, Array.prototype.filter/map/every, chấm bài tập trung ở server để ngăn gian lận phía client.
 */

export const chamDiemToanBoBaiThi = (banDoCauHoi, cauTrucDaTron, danhSachCauTraLoiClient = []) => {
  const banDoTraLoi = new Map(
    danhSachCauTraLoiClient.map((muc) => [
      muc.cauHoi.toString(),
      {
        dapAnDaChon: Array.isArray(muc.dapAnDaChon) ? muc.dapAnDaChon : [],
        danhDauXemLai: Boolean(muc.danhDauXemLai),
      },
    ])
  );

  let soCauDung = 0;
  let tongDiemDat = 0;
  let tongDiemToiDa = 0;

  const danhSachKetQua = cauTrucDaTron.map((mucTron) => {
    const idCauHoiStr = mucTron.cauHoi.toString();
    const cauHoi = banDoCauHoi.get(idCauHoiStr);

    if (!cauHoi) {
      return {
        cauHoi: mucTron.cauHoi,
        dapAnDaChon: [],
        danhDauXemLai: false,
        dungHaySai: false,
        diemDatDuoc: 0,
      };
    }

    const diemCau = Number(cauHoi.diem) || 1;
    tongDiemToiDa += diemCau;

    const thongTinTraLoi = banDoTraLoi.get(idCauHoiStr) || {
      dapAnDaChon: [],
      danhDauXemLai: false,
    };

    const danhSachIdDapAnHopLe = new Set(
      cauHoi.danhSachDapAn.map((dapAn) => dapAn._id.toString())
    );
    const dapAnDaChonHopLe = chuanHoaTapId(thongTinTraLoi.dapAnDaChon).filter((id) =>
      danhSachIdDapAnHopLe.has(id)
    );

    const dungHaySai = soSanhDapAnCauHoi(cauHoi, dapAnDaChonHopLe);
    const diemDatDuoc = dungHaySai ? diemCau : 0;

    if (dungHaySai) {
      soCauDung += 1;
      tongDiemDat += diemCau;
    }

    return {
      cauHoi: cauHoi._id,
      dapAnDaChon: dapAnDaChonHopLe,
      danhDauXemLai: thongTinTraLoi.danhDauXemLai,
      dungHaySai,
      diemDatDuoc,
    };
  });

  const diemThang10 =
    tongDiemToiDa > 0 ? Math.round((tongDiemDat / tongDiemToiDa) * 1000) / 100 : 0;

  return {
    danhSachCauTraLoiDaCham: danhSachKetQua,
    soCauDung,
    tongSoCau: cauTrucDaTron.length,
    diemSo: diemThang10,
  };
};
/*
 * [GHI CHÚ HÀM]: chamDiemToanBoBaiThi
 * - Chức năng: Thực hiện chấm điểm toàn bộ lượt thi tại server, lọc sạch các ID đáp án không hợp lệ, tính số câu đúng và quy đổi điểm thang 10 làm tròn 2 chữ số thập phân.
 * - Kiến thức áp dụng: ES6 Map & Set (tra cứu O(1)), Array.prototype.map/filter, làm tròn số học chính xác, logic bảo mật chấm bài tuyệt đối tại Backend.
 */

export const anDapAnDungChoClient = (cauTrucDaTron, banDoCauHoi, danhSachCauTraLoi = []) => {
  const banDoTraLoi = new Map(
    danhSachCauTraLoi.map((muc) => [muc.cauHoi.toString(), muc])
  );

  return cauTrucDaTron
    .map((mucTron, chiSo) => {
      const idCauHoiStr = mucTron.cauHoi.toString();
      const cauHoi = banDoCauHoi.get(idCauHoiStr);
      if (!cauHoi) {
        return null;
      }

      const banDoDapAn = new Map(
        cauHoi.danhSachDapAn.map((dapAn) => [dapAn._id.toString(), dapAn])
      );

      const dapAnDaSapXep = mucTron.thuTuDapAn
        .map((idDapAn) => banDoDapAn.get(idDapAn.toString()))
        .filter(Boolean)
        .map((dapAn) => ({
          _id: dapAn._id,
          noiDung: dapAn.noiDung,
        }));

      const traLoiHienTai = banDoTraLoi.get(idCauHoiStr);

      return {
        soThuTu: chiSo + 1,
        _id: cauHoi._id,
        noiDung: cauHoi.noiDung,
        loaiCauHoi: cauHoi.loaiCauHoi,
        doKho: cauHoi.doKho,
        diem: cauHoi.diem,
        danhSachDapAn: dapAnDaSapXep,
        dapAnDaChon: traLoiHienTai ? traLoiHienTai.dapAnDaChon.map((id) => id.toString()) : [],
        danhDauXemLai: traLoiHienTai ? Boolean(traLoiHienTai.danhDauXemLai) : false,
      };
    })
    .filter(Boolean);
};
/*
 * [GHI CHÚ HÀM]: anDapAnDungChoClient
 * - Chức năng: Dựng danh sách câu hỏi gửi về trình duyệt khi thí sinh đang làm bài — tuyệt đối loại bỏ trường laDapAnDung và giaiThich để chống xem đáp án qua DevTools/Network.
 * - Kiến thức áp dụng: ES6 Map, Array.prototype.map/filter, bảo mật dữ liệu trả về (DTO Projection), giữ nguyên thứ tự câu và đáp án đã trộn của lượt thi.
 */

export const taoChiTietKetQuaSauNop = (
  cauTrucDaTron,
  banDoCauHoi,
  danhSachCauTraLoi = [],
  choPhepXemDapAn = true
) => {
  const banDoTraLoi = new Map(
    danhSachCauTraLoi.map((muc) => [muc.cauHoi.toString(), muc])
  );

  return cauTrucDaTron
    .map((mucTron, chiSo) => {
      const idCauHoiStr = mucTron.cauHoi.toString();
      const cauHoi = banDoCauHoi.get(idCauHoiStr);
      if (!cauHoi) {
        return null;
      }

      const banDoDapAn = new Map(
        cauHoi.danhSachDapAn.map((dapAn) => [dapAn._id.toString(), dapAn])
      );

      const dapAnDaSapXep = mucTron.thuTuDapAn
        .map((idDapAn) => banDoDapAn.get(idDapAn.toString()))
        .filter(Boolean)
        .map((dapAn) => ({
          _id: dapAn._id,
          noiDung: dapAn.noiDung,
          ...(choPhepXemDapAn ? { laDapAnDung: dapAn.laDapAnDung } : {}),
        }));

      const traLoi = banDoTraLoi.get(idCauHoiStr);

      return {
        soThuTu: chiSo + 1,
        _id: cauHoi._id,
        noiDung: cauHoi.noiDung,
        loaiCauHoi: cauHoi.loaiCauHoi,
        doKho: cauHoi.doKho,
        diem: cauHoi.diem,
        danhSachDapAn: dapAnDaSapXep,
        dapAnDaChon: traLoi ? traLoi.dapAnDaChon.map((id) => id.toString()) : [],
        danhDauXemLai: traLoi ? Boolean(traLoi.danhDauXemLai) : false,
        dungHaySai: traLoi ? Boolean(traLoi.dungHaySai) : false,
        diemDatDuoc: traLoi ? traLoi.diemDatDuoc : 0,
        ...(choPhepXemDapAn ? { giaiThich: cauHoi.giaiThich || '' } : {}),
      };
    })
    .filter(Boolean);
};
/*
 * [GHI CHÚ HÀM]: taoChiTietKetQuaSauNop
 * - Chức năng: Tạo báo cáo chi tiết từng câu hỏi sau khi thí sinh đã nộp bài xong, kèm đáp án đúng và giải thích nếu đề thi cho phép xem đáp án.
 * - Kiến thức áp dụng: ES6 Conditional Object Spread, Map lookup, kiểm soát hiển thị kết quả theo cấu hình đề thi (choPhepXemDapAn).
 */
