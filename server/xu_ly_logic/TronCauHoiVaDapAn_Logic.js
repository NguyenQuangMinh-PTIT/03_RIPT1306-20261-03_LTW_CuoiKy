export const tronMangNgauNhien = (mangGoc) => {
  const banSao = [...mangGoc];

  for (let viTri = banSao.length - 1; viTri > 0; viTri -= 1) {
    const viTriNgauNhien = Math.floor(Math.random() * (viTri + 1));
    [banSao[viTri], banSao[viTriNgauNhien]] = [banSao[viTriNgauNhien], banSao[viTri]];
  }

  return banSao;
};
/*
 * [GHI CHÚ HÀM]: tronMangNgauNhien
 * - Chức năng: Xáo trộn ngẫu nhiên đồng đều các phần tử trong mảng bằng thuật toán Fisher-Yates mà không làm biến đổi (mutate) mảng gốc.
 * - Kiến thức áp dụng: Thuật toán Fisher-Yates Shuffle O(n), ES6 Spread Operator ([...mangGoc]), Array Destructuring Swap, nguyên tắc bất biến (Immutability).
 */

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
/*
 * [GHI CHÚ HÀM]: taoCauTrucDeDaTronChoThiSinh
 * - Chức năng: Sinh ra một bản chụp (snapshot) thứ tự câu hỏi và thứ tự đáp án riêng biệt cho từng lượt thi của mỗi thí sinh để lưu vào MongoDB, giúp F5 không bị xáo lại đề.
 * - Kiến thức áp dụng: ES6 Destructuring tham số với giá trị mặc định, Array.prototype.map, Spread Operator, chống nhìn bài giữa các thí sinh.
 */
