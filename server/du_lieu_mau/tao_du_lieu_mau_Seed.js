import { ketNoiCoSoDuLieu, ngatKetNoiCoSoDuLieu } from '../cau_hinh/KetNoiCSDL_Config.js';
import { NguoiDung } from '../mo_hinh/NguoiDung_ModelDB.js';
import { MonHoc } from '../mo_hinh/MonHoc_ModelDB.js';
import { CauHoi } from '../mo_hinh/CauHoi_ModelDB.js';
import { DeThi } from '../mo_hinh/DeThi_ModelDB.js';
import { LuotThi } from '../mo_hinh/LuotThi_ModelDB.js';
import { taoCauTrucDeDaTronChoThiSinh } from '../xu_ly_logic/TronCauHoiVaDapAn_Logic.js';
import { chamDiemToanBoBaiThi } from '../xu_ly_logic/TinhDiemVaChamBai_Logic.js';

const taoMocThoiGianLechNgay = (soNgay) => {
  return new Date(Date.now() + soNgay * 24 * 60 * 60 * 1000);
};

const taoDanhSachCauHoiMau = (banDoMonHoc, gv1Id, gv2Id) => {
  const monLTW = banDoMonHoc.get('INT1434');
  const monCSDL = banDoMonHoc.get('INT1313');
  const monCTDL = banDoMonHoc.get('INT1306');

  return [
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Thẻ HTML5 ngữ nghĩa nào dùng để đánh dấu khu vực điều hướng chính của trang web?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: '<nav>', laDapAnDung: true },
        { noiDung: '<div class="menu">', laDapAnDung: false },
        { noiDung: '<aside>', laDapAnDung: false },
        { noiDung: '<section>', laDapAnDung: false },
      ],
      giaiThich: 'Thẻ <nav> biểu thị tập hợp các liên kết điều hướng chính, hỗ trợ tốt cho SEO và trình đọc màn hình.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong JavaScript ES6, từ khóa nào dùng để khai báo biến có phạm vi khối (block scope) và không thể gán lại tham chiếu?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'const', laDapAnDung: true },
        { noiDung: 'var', laDapAnDung: false },
        { noiDung: 'let', laDapAnDung: false },
        { noiDung: 'static', laDapAnDung: false },
      ],
      giaiThich: 'const có phạm vi block scope và cấm gán lại giá trị mới cho định danh đó.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Mã trạng thái HTTP nào thường được REST API trả về khi tạo mới thành công một tài nguyên bằng phương thức POST?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: '201 Created', laDapAnDung: true },
        { noiDung: '200 OK', laDapAnDung: false },
        { noiDung: '204 No Content', laDapAnDung: false },
        { noiDung: '301 Moved Permanently', laDapAnDung: false },
      ],
      giaiThich: '201 Created biểu thị yêu cầu đã thành công và một tài nguyên mới đã được tạo trên máy chủ.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong React, thuộc tính nào bắt buộc phải truyền ổn định khi render danh sách phần tử bằng hàm map()?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'key', laDapAnDung: true },
        { noiDung: 'index', laDapAnDung: false },
        { noiDung: 'ref', laDapAnDung: false },
        { noiDung: 'name', laDapAnDung: false },
      ],
      giaiThich: 'React dựa vào prop key duy nhất và ổn định để đối chiếu Virtual DOM (reconciliation) hiệu quả.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong Tailwind CSS, lớp tiện ích nào dùng để bật bố cục Flexbox căn giữa theo cả hai trục ngang và dọc?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'flex items-center justify-center', laDapAnDung: true },
        { noiDung: 'block text-center align-middle', laDapAnDung: false },
        { noiDung: 'grid center-all', laDapAnDung: false },
        { noiDung: 'flex content-middle items-middle', laDapAnDung: false },
      ],
      giaiThich: 'flex bật Flexbox, items-center căn giữa trục phụ (cross-axis) và justify-center căn giữa trục chính (main-axis).',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Những phương thức mảng nào sau đây KHÔNG làm thay đổi trực tiếp (mutate) mảng gốc trong JavaScript? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'Array.prototype.map()', laDapAnDung: true },
        { noiDung: 'Array.prototype.filter()', laDapAnDung: true },
        { noiDung: 'Array.prototype.splice()', laDapAnDung: false },
        { noiDung: 'Array.prototype.slice()', laDapAnDung: true },
      ],
      giaiThich: 'map, filter và slice luôn trả về mảng mới; còn splice sửa trực tiếp trên mảng gốc.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Tại sao cần trả về hàm dọn dẹp (cleanup function) bên trong React useEffect khi đăng ký setInterval hoặc sự kiện window?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'Để hủy bộ đếm/listener khi component unmount hoặc trước lần chạy effect tiếp theo, tránh rò rỉ bộ nhớ', laDapAnDung: true },
        { noiDung: 'Để tăng tốc độ biên dịch JSX của Vite', laDapAnDung: false },
        { noiDung: 'Để tự động lưu state vào localStorage', laDapAnDung: false },
        { noiDung: 'Vì React sẽ báo lỗi biên dịch nếu thiếu return', laDapAnDung: false },
      ],
      giaiThich: 'Cleanup ngăn chặn memory leak, tránh nhiều timer chạy song song hoặc cập nhật state trên component đã bị gỡ.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong React Router v6, thành phần nào dùng trong Layout cha để đánh dấu vị trí hiển thị các tuyến con (Nested Routes)?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: '<Outlet />', laDapAnDung: true },
        { noiDung: '<Switch />', laDapAnDung: false },
        { noiDung: '<Navigate />', laDapAnDung: false },
        { noiDung: '<BrowserRouter />', laDapAnDung: false },
      ],
      giaiThich: '<Outlet /> đóng vai trò khe chứa (placeholder) để render route con tương ứng với URL hiện tại.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Sự khác biệt chính giữa mã trạng thái HTTP 401 Unauthorized và 403 Forbidden trong REST API là gì?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: '401 nghĩa là chưa xác thực (thiếu/sai token); 403 nghĩa là đã xác thực nhưng không đủ quyền truy cập tài nguyên', laDapAnDung: true },
        { noiDung: '401 dùng cho GET còn 403 dùng cho POST', laDapAnDung: false },
        { noiDung: '401 là lỗi cơ sở dữ liệu còn 403 là lỗi mạng', laDapAnDung: false },
        { noiDung: 'Hai mã trạng thái này hoàn toàn giống nhau và dùng thay thế lẫn nhau', laDapAnDung: false },
      ],
      giaiThich: '401 liên quan đến Authentication (xác thực danh tính), còn 403 liên quan đến Authorization (phân quyền vai trò).',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Các thành phần cốt lõi khi cấu hình quản lý trạng thái bằng Redux Toolkit bao gồm những gì? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'configureStore() để khởi tạo kho lưu trữ tập trung', laDapAnDung: true },
        { noiDung: 'createSlice() để định nghĩa state, reducers và tự sinh action creators', laDapAnDung: true },
        { noiDung: 'useSelector và useDispatch để đọc state và gửi action trong component', laDapAnDung: true },
        { noiDung: 'mongoose.connect() để đồng bộ Redux với trình duyệt', laDapAnDung: false },
      ],
      giaiThich: 'Redux Toolkit sử dụng configureStore, createSlice kết hợp hook useSelector/useDispatch từ react-redux.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong hệ thống thi trắc nghiệm trực tuyến an toàn, đâu là những nguyên tắc bảo mật BẮT BUỘC phải thực thi ở phía server? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Không gửi trường đáp án đúng về trình duyệt khi thí sinh đang làm bài', laDapAnDung: true },
        { noiDung: 'Tính mốc hết giờ dựa trên thời điểm bắt đầu lưu ở server thay vì tin đồng hồ trình duyệt', laDapAnDung: true },
        { noiDung: 'Kiểm tra quyền vai trò qua middleware trên mọi API nhạy cảm thay vì chỉ ẩn nút trên giao diện', laDapAnDung: true },
        { noiDung: 'Lưu mật khẩu gốc vào JWT payload để tiện xác thực nhanh', laDapAnDung: false },
      ],
      giaiThich: 'Payload JWT chỉ mã hóa Base64Url nên ai cũng giải mã đọc được; tuyệt đối không chứa mật khẩu hay thông tin nhạy cảm.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Trong Express.js, middleware xử lý lỗi tập trung (Error Handling Middleware) được phân biệt với middleware thường nhờ đặc điểm nào?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Hàm khai báo đầy đủ đúng 4 tham số theo thứ tự (err, req, res, next)', laDapAnDung: true },
        { noiDung: 'Phải đặt ở dòng đầu tiên trước mọi app.use() khác', laDapAnDung: false },
        { noiDung: 'Chỉ nhận 2 tham số (err, res)', laDapAnDung: false },
        { noiDung: 'Bắt buộc phải đặt tên hàm là handleError', laDapAnDung: false },
      ],
      giaiThich: 'Express nhận diện error-handling middleware bằng số lượng tham số (function.length === 4): (err, req, res, next).',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Sự kiện nào của trình duyệt cho phép phát hiện khi thí sinh chuyển sang tab khác hoặc thu nhỏ cửa sổ trình duyệt?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'document.addEventListener("visibilitychange", ...)', laDapAnDung: true },
        { noiDung: 'window.addEventListener("tabclose", ...)', laDapAnDung: false },
        { noiDung: 'document.addEventListener("screenchange", ...)', laDapAnDung: false },
        { noiDung: 'navigator.onTabLeave(...)', laDapAnDung: false },
      ],
      giaiThich: 'Page Visibility API phát sự kiện visibilitychange kèm thuộc tính document.hidden / document.visibilityState.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Khi nào nên sử dụng kết hợp useMemo và useCallback trong React?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Khi cần ghi nhớ kết quả phép tính tốn kém hoặc giữ ổn định tham chiếu hàm truyền xuống component con/dependency của useEffect', laDapAnDung: true },
        { noiDung: 'Bọc mọi biến và mọi hàm trong toàn bộ ứng dụng để chạy nhanh gấp đôi', laDapAnDung: false },
        { noiDung: 'Thay thế hoàn toàn cho useState và Redux', laDapAnDung: false },
        { noiDung: 'Chỉ dùng khi gọi API bằng Axios', laDapAnDung: false },
      ],
      giaiThich: 'Lạm dụng useMemo/useCallback gây tốn bộ nhớ và độ phức tạp; chỉ dùng khi có lý do rõ ràng về hiệu năng hoặc ổn định tham chiếu.',
      diem: 1,
    },
    {
      monHoc: monLTW,
      nguoiTao: gv1Id,
      noiDung: 'Thuật toán băm mật khẩu bcrypt chống lại tấn công bảng cầu vồng (rainbow table) và dò vét (brute-force) bằng cơ chế nào? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Tự động sinh chuỗi muối (salt) ngẫu nhiên riêng cho từng mật khẩu', laDapAnDung: true },
        { noiDung: 'Cho phép điều chỉnh chi phí tính toán (cost factor / salt rounds) để làm chậm quá trình thử mật khẩu', laDapAnDung: true },
        { noiDung: 'Cho phép giải mã ngược mật khẩu ban đầu bằng khóa JWT_SECRET', laDapAnDung: false },
        { noiDung: 'Lưu bản sao mật khẩu trên localStorage của người dùng', laDapAnDung: false },
      ],
      giaiThich: 'bcrypt là hàm băm một chiều (không giải mã ngược được), dùng salt ngẫu nhiên và hệ số lặp chậm có chủ đích.',
      diem: 1,
    },

    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Trong MongoDB, đơn vị lưu trữ dữ liệu tương đương với một "bảng" (Table) trong CSDL quan hệ là gì?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'Collection', laDapAnDung: true },
        { noiDung: 'Document', laDapAnDung: false },
        { noiDung: 'Field', laDapAnDung: false },
        { noiDung: 'Index', laDapAnDung: false },
      ],
      giaiThich: 'MongoDB lưu trữ các Document (định dạng BSON) bên trong các Collection.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Toán tử truy vấn nào trong MongoDB dùng để tìm kiếm chuỗi theo biểu thức chính quy (không phân biệt hoa thường với $options: "i")?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: '$regex', laDapAnDung: true },
        { noiDung: '$like', laDapAnDung: false },
        { noiDung: '$searchText', laDapAnDung: false },
        { noiDung: '$contains', laDapAnDung: false },
      ],
      giaiThich: '$regex cho phép đối khớp mẫu chuỗi linh hoạt ngay trên máy chủ MongoDB.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Trong Mongoose, phương thức nào được dùng để nạp dữ liệu thực của tài liệu liên kết thông qua ObjectId ref?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'populate()', laDapAnDung: true },
        { noiDung: 'join()', laDapAnDung: false },
        { noiDung: 'merge()', laDapAnDung: false },
        { noiDung: 'attach()', laDapAnDung: false },
      ],
      giaiThich: 'populate() tự động thay thế trường ObjectId tham chiếu bằng tài liệu tương ứng từ collection đích.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Cặp phương thức nào thường được kết hợp để thực hiện phân trang ở phía server trong MongoDB?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'skip() và limit()', laDapAnDung: true },
        { noiDung: 'offset() và take()', laDapAnDung: false },
        { noiDung: 'slice() và cut()', laDapAnDung: false },
        { noiDung: 'page() và size()', laDapAnDung: false },
      ],
      giaiThich: 'skip((trang - 1) * gioiHan) bỏ qua các bản ghi của trang trước và limit(gioiHan) giới hạn số bản ghi trả về.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Những giai đoạn (stages) nào thuộc MongoDB Aggregation Pipeline? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: '$match', laDapAnDung: true },
        { noiDung: '$group', laDapAnDung: true },
        { noiDung: '$lookup', laDapAnDung: true },
        { noiDung: '$whereJoin', laDapAnDung: false },
      ],
      giaiThich: 'Aggregation Pipeline xử lý dữ liệu qua chuỗi stage như $match, $group, $lookup, $project, $sort, $facet...',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Khi nào nên chọn nhúng tài liệu (Embedded Document) thay vì tham chiếu (ObjectId Ref) trong thiết kế MongoDB?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'Khi quan hệ là 1-ít (1-to-few), dữ liệu con gắn chặt vòng đời với cha và luôn được đọc/ghi cùng nhau', laDapAnDung: true },
        { noiDung: 'Khi dữ liệu con phát triển không giới hạn tới hàng triệu phần tử', laDapAnDung: false },
        { noiDung: 'Khi dữ liệu con cần được chia sẻ độc lập giữa nhiều collection khác nhau', laDapAnDung: false },
        { noiDung: 'Khi kích thước document dự kiến vượt quá 16MB', laDapAnDung: false },
      ],
      giaiThich: 'Nhúng document (như danhSachDapAn trong CauHoi) giúp đọc/ghi nguyên tử trong 1 truy vấn mà không lo vượt giới hạn BSON 16MB.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Toán tử MongoDB nào lọc các tài liệu có giá trị trường nằm trong một danh sách cho trước?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: '$in', laDapAnDung: true },
        { noiDung: '$gte', laDapAnDung: false },
        { noiDung: '$exists', laDapAnDung: false },
        { noiDung: '$set', laDapAnDung: false },
      ],
      giaiThich: 'Ví dụ: { trangThai: { $in: ["da_nop", "het_gio_tu_nop"] } } lọc các lượt thi đã hoàn thành.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Trong bài toán tạo đề thi ngẫu nhiên N câu theo độ khó trong MongoDB, stage Aggregation nào cho phép lấy ngẫu nhiên N tài liệu?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: '$sample', laDapAnDung: true },
        { noiDung: '$random', laDapAnDung: false },
        { noiDung: '$shuffle', laDapAnDung: false },
        { noiDung: '$pick', laDapAnDung: false },
      ],
      giaiThich: '{ $sample: { size: N } } chọn ngẫu nhiên N tài liệu trực tiếp trên MongoDB server.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Trong MongoDB Aggregation Pipeline, giai đoạn $facet mang lại lợi ích gì?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Chạy song song nhiều nhánh pipeline trên cùng tập tài liệu đầu vào trong một lần truy vấn duy nhất (ví dụ: vừa tính thống kê tổng quan vừa tính phổ điểm)', laDapAnDung: true },
        { noiDung: 'Mã hóa toàn bộ collection trước khi gửi qua mạng', laDapAnDung: false },
        { noiDung: 'Tự động tạo chỉ mục (index) cho mọi trường trong schema', laDapAnDung: false },
        { noiDung: 'Xóa bỏ các tài liệu bị trùng lặp khóa chính', laDapAnDung: false },
      ],
      giaiThich: '$facet giảm số vòng gọi mạng tới MongoDB bằng cách tách nhiều pipeline con từ chung một tập dữ liệu sau $match.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Đặt chỉ mục kết hợp (Compound Index) { deThi: 1, trangThai: 1, diemSo: -1 } trên collection LuotThi tối ưu trực tiếp cho những tác vụ nào? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Lọc các lượt thi đã nộp của một đề thi cụ thể', laDapAnDung: true },
        { noiDung: 'Sắp xếp bảng xếp hạng theo điểm từ cao xuống thấp mà không cần sort toàn bộ collection trong RAM', laDapAnDung: true },
        { noiDung: 'Tăng tốc truy vấn theo deThi (nhờ quy tắc index prefix)', laDapAnDung: true },
        { noiDung: 'Tăng tốc tìm kiếm chuỗi con trên trường hoTen của collection NguoiDung', laDapAnDung: false },
      ],
      giaiThich: 'Compound Index tuân theo quy tắc tiền tố trái (ESR: Equality - Sort - Range) trên chính collection LuotThi.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Giới hạn kích thước tối đa của một tài liệu BSON đơn lẻ trong MongoDB là bao nhiêu?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: '16 MB', laDapAnDung: true },
        { noiDung: '4 MB', laDapAnDung: false },
        { noiDung: '64 MB', laDapAnDung: false },
        { noiDung: 'Không giới hạn', laDapAnDung: false },
      ],
      giaiThich: 'Mỗi document BSON tối đa 16 MB nhằm ngăn việc tiêu tốn RAM quá mức và tránh băng thông truyền tải lớn.',
      diem: 1,
    },
    {
      monHoc: monCSDL,
      nguoiTao: gv2Id,
      noiDung: 'Trong Mongoose Schema, tùy chọn select: false trên trường matKhau có tác dụng gì?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Mặc định loại trừ trường matKhau khỏi mọi kết quả truy vấn find/findOne trừ khi chủ động gọi .select("+matKhau")', laDapAnDung: true },
        { noiDung: 'Không lưu trường matKhau vào cơ sở dữ liệu', laDapAnDung: false },
        { noiDung: 'Ngăn không cho cập nhật mật khẩu sau khi tạo tài khoản', laDapAnDung: false },
        { noiDung: 'Tự động mã hóa trường matKhau bằng SHA-256', laDapAnDung: false },
      ],
      giaiThich: 'select: false là lớp phòng vệ mặc định giúp tránh vô tình làm lộ chuỗi băm mật khẩu khi trả về API.',
      diem: 1,
    },

    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Cấu trúc dữ liệu Ngăn xếp (Stack) hoạt động theo nguyên tắc nào?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'LIFO (Vào sau, ra trước)', laDapAnDung: true },
        { noiDung: 'FIFO (Vào trước, ra trước)', laDapAnDung: false },
        { noiDung: 'Truy cập ngẫu nhiên theo khóa băm', laDapAnDung: false },
        { noiDung: 'Ưu tiên phần tử nhỏ nhất ra trước', laDapAnDung: false },
      ],
      giaiThich: 'Stack chèn và lấy phần tử tại cùng một đầu đỉnh (top), tức là Last In First Out.',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Độ phức tạp thời gian trung bình của thao tác tìm kiếm trong bảng băm (Hash Table / JavaScript Map) là bao nhiêu?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'O(1)', laDapAnDung: true },
        { noiDung: 'O(n)', laDapAnDung: false },
        { noiDung: 'O(n log n)', laDapAnDung: false },
        { noiDung: 'O(n²)', laDapAnDung: false },
      ],
      giaiThich: 'Bảng băm ánh xạ trực tiếp khóa sang địa chỉ bucket nên tra cứu trung bình đạt hằng số O(1).',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Thuật toán tìm kiếm nhị phân (Binary Search) đòi hỏi điều kiện tiên quyết nào trên mảng đầu vào?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'de',
      danhSachDapAn: [
        { noiDung: 'Mảng phải được sắp xếp theo thứ tự tăng dần hoặc giảm dần', laDapAnDung: true },
        { noiDung: 'Mảng chỉ chứa các số nguyên dương', laDapAnDung: false },
        { noiDung: 'Số phần tử phải là lũy thừa của 2', laDapAnDung: false },
        { noiDung: 'Các phần tử không được trùng nhau', laDapAnDung: false },
      ],
      giaiThich: 'Tìm kiếm nhị phân chia đôi khoảng tìm kiếm dựa trên tính đơn điệu của mảng đã sắp xếp, đạt O(log n).',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Thuật toán xáo trộn mảng Fisher-Yates (dùng để trộn đề thi trắc nghiệm) có độ phức tạp thời gian là bao nhiêu?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'O(n)', laDapAnDung: true },
        { noiDung: 'O(n log n)', laDapAnDung: false },
        { noiDung: 'O(n²)', laDapAnDung: false },
        { noiDung: 'O(log n)', laDapAnDung: false },
      ],
      giaiThich: 'Fisher-Yates chỉ duyệt ngược mảng đúng một lần từ n-1 về 1 và hoán đổi ngẫu nhiên, đạt O(n) và phân phối đều.',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Những thuật toán sắp xếp nào sau đây có độ phức tạp trường hợp xấu nhất là O(n log n)? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'Merge Sort', laDapAnDung: true },
        { noiDung: 'Heap Sort', laDapAnDung: true },
        { noiDung: 'Quick Sort (chọn chốt cuối trên mảng đã sắp)', laDapAnDung: false },
        { noiDung: 'Bubble Sort', laDapAnDung: false },
      ],
      giaiThich: 'Merge Sort và Heap Sort luôn đảm bảo O(n log n) kể cả trường hợp xấu nhất; Quick Sort có thể suy biến về O(n²).',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Duyệt cây tìm kiếm nhị phân (BST) theo thứ tự nào sẽ cho ra dãy khóa tăng dần?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'trung_binh',
      danhSachDapAn: [
        { noiDung: 'Duyệt giữa (In-order: Trái - Gốc - Phải)', laDapAnDung: true },
        { noiDung: 'Duyệt trước (Pre-order: Gốc - Trái - Phải)', laDapAnDung: false },
        { noiDung: 'Duyệt sau (Post-order: Trái - Phải - Gốc)', laDapAnDung: false },
        { noiDung: 'Duyệt theo mức (Level-order / BFS)', laDapAnDung: false },
      ],
      giaiThich: 'Trong BST mọi khóa nhánh trái < gốc < nhánh phải nên duyệt In-order luôn trả về thứ tự tăng dần.',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Cây cân bằng AVL và Cây Đỏ-Đen (Red-Black Tree) giải quyết vấn đề gì của cây tìm kiếm nhị phân thông thường?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Ngăn cây suy biến thành danh sách liên kết (chiều cao O(n)), giữ chiều cao luôn O(log n)', laDapAnDung: true },
        { noiDung: 'Giảm bộ nhớ lưu trữ xuống còn một nửa', laDapAnDung: false },
        { noiDung: 'Cho phép lưu khóa trùng lặp không cần so sánh', laDapAnDung: false },
        { noiDung: 'Biến thao tác duyệt toàn bộ cây thành O(1)', laDapAnDung: false },
      ],
      giaiThich: 'Nhờ phép xoay cân bằng sau khi thêm/xóa, các thao tác tìm kiếm/chèn/xóa luôn đảm bảo O(log n).',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Thuật toán Dijkstra tìm đường đi ngắn nhất từ một đỉnh nguồn KHÔNG hoạt động đúng khi đồ thị có đặc điểm nào?',
      loaiCauHoi: 'mot_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Đồ thị chứa cạnh có trọng số âm', laDapAnDung: true },
        { noiDung: 'Đồ thị vô hướng liên thông', laDapAnDung: false },
        { noiDung: 'Đồ thị có chu trình trọng số dương', laDapAnDung: false },
        { noiDung: 'Đồ thị thưa (ít cạnh)', laDapAnDung: false },
      ],
      giaiThich: 'Dijkstra dựa trên giả định tham lam rằng đường đi đã chốt không thể ngắn hơn nữa, giả định này bị phá vỡ khi có cạnh âm.',
      diem: 1,
    },
    {
      monHoc: monCTDL,
      nguoiTao: gv1Id,
      noiDung: 'Cấu trúc chỉ mục B-Tree / WiredTiger B-Tree được MongoDB sử dụng mang lại ưu thế gì? (Chọn nhiều đáp án)',
      loaiCauHoi: 'nhieu_dap_an',
      doKho: 'kho',
      danhSachDapAn: [
        { noiDung: 'Hỗ trợ hiệu quả cả truy vấn bằng (=) lẫn truy vấn khoảng ($gte, $lte)', laDapAnDung: true },
        { noiDung: 'Tối ưu số lần đọc trang đĩa (Disk I/O) nhờ bậc phân nhánh cao và cây thấp', laDapAnDung: true },
        { noiDung: 'Cho phép duyệt dữ liệu theo thứ tự đã sắp xếp (sort)', laDapAnDung: true },
        { noiDung: 'Không tốn thêm không gian lưu trữ khi tạo thêm chỉ mục', laDapAnDung: false },
      ],
      giaiThich: 'B-Tree cân bằng đa nhánh là nền tảng của hầu hết chỉ mục CSDL hiện đại, nhưng vẫn tốn dung lượng lưu trữ và chi phí ghi.',
      diem: 1,
    },
  ];
};

const taoLuotThiMauDaNop = ({
  deThi,
  thiSinhId,
  lanThiThu,
  danhSachCauHoiDe,
  tyLeTraLoiDung,
  soLanRoiTab,
  soPhutLamBai,
  cachDayGio,
}) => {
  const cauTrucDaTron = taoCauTrucDeDaTronChoThiSinh(danhSachCauHoiDe, {
    tronCauHoi: deThi.tronCauHoi,
    tronDapAn: deThi.tronDapAn,
  });

  const banDoCauHoi = new Map(
    danhSachCauHoiDe.map((cauHoi) => [cauHoi._id.toString(), cauHoi])
  );

  const soCauMucTieuDung = Math.round(cauTrucDaTron.length * tyLeTraLoiDung);
  const danhSachTraLoiGiaLap = cauTrucDaTron.map((muc, chiSo) => {
    const cauHoi = banDoCauHoi.get(muc.cauHoi.toString());
    const muonDung = chiSo < soCauMucTieuDung;

    if (muonDung) {
      return {
        cauHoi: cauHoi._id,
        dapAnDaChon: cauHoi.danhSachDapAn
          .filter((dapAn) => dapAn.laDapAnDung)
          .map((dapAn) => dapAn._id),
        danhDauXemLai: chiSo === 1,
      };
    }

    const dapAnSai = cauHoi.danhSachDapAn.find((dapAn) => !dapAn.laDapAnDung);
    return {
      cauHoi: cauHoi._id,
      dapAnDaChon: dapAnSai ? [dapAnSai._id] : [],
      danhDauXemLai: chiSo === cauTrucDaTron.length - 1,
    };
  });

  const ketQuaCham = chamDiemToanBoBaiThi(banDoCauHoi, cauTrucDaTron, danhSachTraLoiGiaLap);
  const thoiDiemNopBai = new Date(Date.now() - cachDayGio * 60 * 60 * 1000);
  const thoiGianLamThucTeGiay = Math.min(soPhutLamBai * 60, deThi.thoiGianLamBai * 60);
  const thoiDiemBatDau = new Date(thoiDiemNopBai.getTime() - thoiGianLamThucTeGiay * 1000);
  const thoiDiemHetHan = new Date(thoiDiemBatDau.getTime() + deThi.thoiGianLamBai * 60 * 1000);

  const lichSuRoiTab = Array.from({ length: soLanRoiTab }, (_, chiSo) => ({
    thoiDiem: new Date(thoiDiemBatDau.getTime() + (chiSo + 1) * 90 * 1000),
    lyDo: 'Chuyển sang tab hoặc cửa sổ khác',
  }));

  return {
    deThi: deThi._id,
    thiSinh: thiSinhId,
    lanThiThu,
    thoiDiemBatDau,
    thoiDiemHetHan,
    thoiDiemNopBai,
    thoiGianLamThucTeGiay,
    trangThai: 'da_nop',
    cauTrucDaTron,
    danhSachCauTraLoi: ketQuaCham.danhSachCauTraLoiDaCham,
    soCauDung: ketQuaCham.soCauDung,
    tongSoCau: ketQuaCham.tongSoCau,
    diemSo: ketQuaCham.diemSo,
    soLanRoiTab,
    lichSuRoiTab,
  };
};

const chayKhoiTaoDuLieuMau = async () => {
  try {
    await ketNoiCoSoDuLieu();

    console.log('[Seed] Đang làm sạch dữ liệu cũ trên 5 collection...');
    await Promise.all([
      LuotThi.deleteMany({}),
      DeThi.deleteMany({}),
      CauHoi.deleteMany({}),
      MonHoc.deleteMany({}),
      NguoiDung.deleteMany({}),
    ]);

    console.log('[Seed] Đang tạo tài khoản demo cho đủ 3 vai trò (Admin, Giảng viên, Thí sinh)...');
    const danhSachNguoiDungMau = [
      {
        hoTen: 'Nguyễn Quản Trị',
        email: 'admin@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'admin',
        maSo: 'AD001',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'TS. Trần Minh Khoa',
        email: 'giangvien@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'giang_vien',
        maSo: 'GV001',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'ThS. Lê Thu Hương',
        email: 'giangvien2@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'giang_vien',
        maSo: 'GV002',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'Nguyễn Văn An',
        email: 'thisinh@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'thi_sinh',
        maSo: 'B22DCCN001',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'Trần Thị Bình',
        email: 'thisinh2@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'thi_sinh',
        maSo: 'B22DCCN002',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'Lê Hoàng Cường',
        email: 'thisinh3@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'thi_sinh',
        maSo: 'B22DCCN003',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'Phạm Ngọc Dung',
        email: 'thisinh4@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'thi_sinh',
        maSo: 'B22DCCN004',
        trangThai: 'hoat_dong',
      },
      {
        hoTen: 'Hoàng Minh Đức',
        email: 'thisinh5@ptit.edu.vn',
        matKhau: '123456',
        vaiTro: 'thi_sinh',
        maSo: 'B22DCCN005',
        trangThai: 'hoat_dong',
      },
    ];

    const nguoiDungDaTao = await NguoiDung.create(danhSachNguoiDungMau);
    const banDoEmail = new Map(nguoiDungDaTao.map((nd) => [nd.email, nd]));

    const admin = banDoEmail.get('admin@ptit.edu.vn');
    const gv1 = banDoEmail.get('giangvien@ptit.edu.vn');
    const gv2 = banDoEmail.get('giangvien2@ptit.edu.vn');
    const ts1 = banDoEmail.get('thisinh@ptit.edu.vn');
    const ts2 = banDoEmail.get('thisinh2@ptit.edu.vn');
    const ts3 = banDoEmail.get('thisinh3@ptit.edu.vn');
    const ts4 = banDoEmail.get('thisinh4@ptit.edu.vn');
    const ts5 = banDoEmail.get('thisinh5@ptit.edu.vn');

    console.log('[Seed] Đang tạo danh mục môn học...');
    const monHocDaTao = await MonHoc.create([
      {
        maMon: 'INT1434',
        tenMon: 'Lập trình Web',
        moTa: 'Phát triển ứng dụng Web Full-stack hiện đại với React, Node.js, Express và MongoDB.',
        soTinChi: 3,
        nguoiTao: admin._id,
      },
      {
        maMon: 'INT1313',
        tenMon: 'Cơ sở dữ liệu',
        moTa: 'Thiết kế mô hình dữ liệu, truy vấn nâng cao, chỉ mục và MongoDB Aggregation Pipeline.',
        soTinChi: 3,
        nguoiTao: admin._id,
      },
      {
        maMon: 'INT1306',
        tenMon: 'Cấu trúc dữ liệu và Giải thuật',
        moTa: 'Phân tích độ phức tạp, ngăn xếp, hàng đợi, cây tìm kiếm, bảng băm và đồ thị.',
        soTinChi: 3,
        nguoiTao: admin._id,
      },
      {
        maMon: 'INT1336',
        tenMon: 'Mạng máy tính',
        moTa: 'Kiến trúc TCP/IP, giao thức HTTP/HTTPS, DNS, SSL/TLS và an toàn truyền tin.',
        soTinChi: 3,
        nguoiTao: admin._id,
      },
    ]);

    const banDoMonHoc = new Map(monHocDaTao.map((mh) => [mh.maMon, mh._id]));

    console.log('[Seed] Đang nạp ngân hàng 36 câu hỏi trắc nghiệm...');
    const danhSachCauHoi = taoDanhSachCauHoiMau(banDoMonHoc, gv1._id, gv2._id);
    const cauHoiDaTao = await CauHoi.create(danhSachCauHoi);

    const cauHoiLTW = cauHoiDaTao.filter(
      (ch) => ch.monHoc.toString() === banDoMonHoc.get('INT1434').toString()
    );
    const cauHoiCSDL = cauHoiDaTao.filter(
      (ch) => ch.monHoc.toString() === banDoMonHoc.get('INT1313').toString()
    );
    const cauHoiCTDL = cauHoiDaTao.filter(
      (ch) => ch.monHoc.toString() === banDoMonHoc.get('INT1306').toString()
    );

    console.log('[Seed] Đang tạo 4 đề thi mẫu (đang mở, sắp mở, đã đóng)...');
    const cauHoiDeLTW = cauHoiLTW.slice(0, 10);
    const cauHoiDeCSDL = cauHoiCSDL.slice(0, 9);
    const cauHoiDeCTDL = cauHoiCTDL.slice(0, 6);
    const cauHoiDeLTWCu = cauHoiLTW.slice(7, 15);

    const deThiDaTao = await DeThi.create([
      {
        tieuDe: 'Kiểm tra Giữa kỳ — Lập trình Web Full-stack',
        moTa: 'Đề thi tổng hợp kiến thức HTML5 ngữ nghĩa, ES6, React Hooks, Redux Toolkit, REST API Express và bảo mật JWT.',
        maDe: 'LTW2026',
        monHoc: banDoMonHoc.get('INT1434'),
        nguoiTao: gv1._id,
        cheDoChonCauHoi: 'thu_cong',
        coCauDoKho: { de: 5, trung_binh: 5, kho: 0 },
        danhSachCauHoi: cauHoiDeLTW.map((ch) => ch._id),
        thoiGianLamBai: 15,
        thoiGianMo: taoMocThoiGianLechNgay(-7),
        thoiGianDong: taoMocThoiGianLechNgay(30),
        soLanThiToiDa: 3,
        tronCauHoi: true,
        tronDapAn: true,
        choPhepXemDapAn: true,
        diemDat: 5,
      },
      {
        tieuDe: 'Đánh giá kiến thức Cơ sở dữ liệu & MongoDB',
        moTa: 'Đề bốc ngẫu nhiên theo cơ cấu 3 Dễ - 3 Trung bình - 3 Khó kiểm tra thiết kế Schema và Aggregation Pipeline.',
        maDe: 'CSDL2026',
        monHoc: banDoMonHoc.get('INT1313'),
        nguoiTao: gv2._id,
        cheDoChonCauHoi: 'ngau_nhien',
        coCauDoKho: { de: 3, trung_binh: 3, kho: 3 },
        danhSachCauHoi: cauHoiDeCSDL.map((ch) => ch._id),
        thoiGianLamBai: 20,
        thoiGianMo: taoMocThoiGianLechNgay(-3),
        thoiGianDong: taoMocThoiGianLechNgay(30),
        soLanThiToiDa: 2,
        tronCauHoi: true,
        tronDapAn: true,
        choPhepXemDapAn: true,
        diemDat: 5,
      },
      {
        tieuDe: 'Thi Cuối kỳ — Cấu trúc dữ liệu và Giải thuật',
        moTa: 'Kỳ thi dự kiến mở sau 5 ngày nữa — dùng để kiểm thử trạng thái kỳ thi sắp mở.',
        maDe: 'CTDL2026',
        monHoc: banDoMonHoc.get('INT1306'),
        nguoiTao: gv1._id,
        cheDoChonCauHoi: 'thu_cong',
        coCauDoKho: { de: 3, trung_binh: 3, kho: 0 },
        danhSachCauHoi: cauHoiDeCTDL.map((ch) => ch._id),
        thoiGianLamBai: 25,
        thoiGianMo: taoMocThoiGianLechNgay(5),
        thoiGianDong: taoMocThoiGianLechNgay(12),
        soLanThiToiDa: 1,
        tronCauHoi: true,
        tronDapAn: true,
        choPhepXemDapAn: true,
        diemDat: 5,
      },
      {
        tieuDe: 'Đề ôn tập Lập trình Web (Học kỳ trước)',
        moTa: 'Kỳ thi đã kết thúc — dùng để kiểm thử server từ chối vào thi hoặc nộp bài ngoài khung giờ mở đề.',
        maDe: 'LTW2025',
        monHoc: banDoMonHoc.get('INT1434'),
        nguoiTao: gv1._id,
        cheDoChonCauHoi: 'thu_cong',
        coCauDoKho: { de: 0, trung_binh: 3, kho: 5 },
        danhSachCauHoi: cauHoiDeLTWCu.map((ch) => ch._id),
        thoiGianLamBai: 15,
        thoiGianMo: taoMocThoiGianLechNgay(-20),
        thoiGianDong: taoMocThoiGianLechNgay(-2),
        soLanThiToiDa: 1,
        tronCauHoi: true,
        tronDapAn: true,
        choPhepXemDapAn: true,
        diemDat: 5,
      },
    ]);

    const deLTW = deThiDaTao[0];
    const deCSDL = deThiDaTao[1];

    console.log('[Seed] Đang tạo 12 lượt thi mẫu để phục vụ thống kê phổ điểm và bảng xếp hạng...');
    const danhSachLuotThiMau = [
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts1._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.8,
        soLanRoiTab: 0,
        soPhutLamBai: 9,
        cachDayGio: 24,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts2._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 1.0,
        soLanRoiTab: 0,
        soPhutLamBai: 8,
        cachDayGio: 20,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts3._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.6,
        soLanRoiTab: 2,
        soPhutLamBai: 13,
        cachDayGio: 16,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts3._id,
        lanThiThu: 2,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.9,
        soLanRoiTab: 0,
        soPhutLamBai: 11,
        cachDayGio: 12,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts4._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.4,
        soLanRoiTab: 3,
        soPhutLamBai: 14,
        cachDayGio: 10,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts5._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.7,
        soLanRoiTab: 1,
        soPhutLamBai: 10,
        cachDayGio: 5,
      }),
      taoLuotThiMauDaNop({
        deThi: deLTW,
        thiSinhId: ts4._id,
        lanThiThu: 2,
        danhSachCauHoiDe: cauHoiDeLTW,
        tyLeTraLoiDung: 0.3,
        soLanRoiTab: 4,
        soPhutLamBai: 12,
        cachDayGio: 3,
      }),

      taoLuotThiMauDaNop({
        deThi: deCSDL,
        thiSinhId: ts1._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeCSDL,
        tyLeTraLoiDung: 0.89,
        soLanRoiTab: 0,
        soPhutLamBai: 12,
        cachDayGio: 18,
      }),
      taoLuotThiMauDaNop({
        deThi: deCSDL,
        thiSinhId: ts2._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeCSDL,
        tyLeTraLoiDung: 0.78,
        soLanRoiTab: 1,
        soPhutLamBai: 15,
        cachDayGio: 14,
      }),
      taoLuotThiMauDaNop({
        deThi: deCSDL,
        thiSinhId: ts3._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeCSDL,
        tyLeTraLoiDung: 0.56,
        soLanRoiTab: 0,
        soPhutLamBai: 17,
        cachDayGio: 9,
      }),
      taoLuotThiMauDaNop({
        deThi: deCSDL,
        thiSinhId: ts4._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeCSDL,
        tyLeTraLoiDung: 0.22,
        soLanRoiTab: 2,
        soPhutLamBai: 19,
        cachDayGio: 6,
      }),
      taoLuotThiMauDaNop({
        deThi: deCSDL,
        thiSinhId: ts5._id,
        lanThiThu: 1,
        danhSachCauHoiDe: cauHoiDeCSDL,
        tyLeTraLoiDung: 1.0,
        soLanRoiTab: 0,
        soPhutLamBai: 11,
        cachDayGio: 2,
      }),
    ];

    await LuotThi.create(danhSachLuotThiMau);

    console.log('\n==================== HOÀN TẤT NẠP DỮ LIỆU MẪU ====================');
    console.log(`- Người dùng: ${nguoiDungDaTao.length} tài khoản (Mật khẩu chung: 123456)`);
    console.log('  + Admin      : admin@ptit.edu.vn / 123456');
    console.log('  + Giảng viên : giangvien@ptit.edu.vn / 123456');
    console.log('  + Thí sinh   : thisinh@ptit.edu.vn / 123456');
    console.log(`- Môn học    : ${monHocDaTao.length} môn`);
    console.log(`- Câu hỏi    : ${cauHoiDaTao.length} câu hỏi`);
    console.log(`- Đề thi     : ${deThiDaTao.length} đề thi (Mã mở: LTW2026, CSDL2026 | Sắp mở: CTDL2026 | Đã đóng: LTW2025)`);
    console.log(`- Lượt thi   : ${danhSachLuotThiMau.length} lượt thi đã chấm mẫu`);
    console.log('===================================================================\n');
  } catch (loi) {
    console.error('[Seed] Lỗi trong quá trình khởi tạo dữ liệu mẫu:', loi);
    process.exitCode = 1;
  } finally {
    await ngatKetNoiCoSoDuLieu();
  }
};

chayKhoiTaoDuLieuMau();
