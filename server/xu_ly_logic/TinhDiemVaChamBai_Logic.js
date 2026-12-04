const chuanHoaTapId = (danhSachId = []) => {
  const tapKhongTrung = new Set(
    danhSachId
      .filter((giaTri) => giaTri !== null && giaTri !== undefined && giaTri !== '')
      .map((giaTri) => giaTri.toString())
  );
  return [...tapKhongTrung].sort();
};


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
