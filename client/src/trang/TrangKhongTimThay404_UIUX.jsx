import { Link } from 'react-router-dom';
import { Home, FileQuestion } from 'lucide-react';

export const TrangKhongTimThay404 = () => {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
        <FileQuestion className="h-10 w-10" />
      </div>
      <p className="mt-5 font-mono text-sm font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        Lỗi 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
        Không tìm thấy trang bạn yêu cầu
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
        Đường dẫn có thể đã thay đổi, không tồn tại hoặc bạn không có quyền truy cập vào địa chỉ này.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
      >
        <Home className="h-4 w-4" />
        Quay về Trang chủ
      </Link>
    </section>
  );
};
