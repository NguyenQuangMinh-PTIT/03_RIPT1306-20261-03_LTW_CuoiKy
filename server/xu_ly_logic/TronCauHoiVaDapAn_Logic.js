export const tronMangNgauNhien = (mangGoc) => {
  const banSao = [...mangGoc];

  for (let viTri = banSao.length - 1; viTri > 0; viTri -= 1) {
    const viTriNgauNhien = Math.floor(Math.random() * (viTri + 1));
    [banSao[viTri], banSao[viTriNgauNhien]] = [banSao[viTriNgauNhien], banSao[viTri]];
  }

  return banSao;
};

export const taoCauTrucDeDaTronChoThiSinh = (danhSachCauHoiDayDu, { tronCauHoi = true, tronDapAn = true } = {}) => {
  const danhSachSauTronCau = tronCauHoi
    ? tronMangNgauNhien(danhSachCauHoiDayDu)
    : [...danhSachCauHoiDayDu];

  return danhSachSauTronCau.map((cauHoi) => {
    const danhSachIdDapAn = cauHoi.danhSachDapAn.map((dapAn) => dapAn._id);
    const thuTuDapAn = tronDapAn ? tronMangNgauNhien(danhSachIdDapAn) : danhSachIdDapAn;

    return {
      cauHoi: cauHoi._id,
      thuTuDapAn,
    };
  });
};
