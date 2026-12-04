import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

const BANG_MAU_PHO_DIEM = [
  '#f43f5e', // 0 - 2
  '#fb7185', // 2 - 4
  '#f59e0b', // 4 - 5
  '#38bdf8', // 5 - 6.5
  '#6366f1', // 6.5 - 8
  '#10b981', // 8 - 9
  '#059669', // 9 - 10
];

const ChuThichBieuDo = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  const duLieu = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-bold text-slate-900 dark:text-white">Khoảng điểm: {label}</p>
      <p className="mt-1 text-indigo-600 dark:text-indigo-400">
        Số bài thi: <strong>{duLieu.soLuong}</strong> lượt
      </p>
      <p className="text-slate-500 dark:text-slate-400">
        Tỷ lệ: <strong>{duLieu.tyLePhanTram}%</strong>
      </p>
    </div>
  );
};
/*
 * [GHI CHÚ HÀM]: ChuThichBieuDo (Custom Recharts Tooltip)
 * - Chức năng: Hiển thị thông tin chi tiết khoảng điểm, số lượng bài thi và tỷ lệ phần trăm khi di chuột vào từng cột trên biểu đồ phổ điểm.
 * - Kiến thức áp dụng: Recharts Custom Tooltip Component, ES6 Props Destructuring.
 */

export const BieuDoPhoDiem = ({ duLieuPhoDiem = [] }) => {
  const tongLuot = duLieuPhoDiem.reduce((tong, muc) => tong + (muc.soLuong || 0), 0);

  return (
    <section
      aria-label="Biểu đồ phổ điểm"
      className="khoi-phan-vung-tuong-tac"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Biểu đồ phổ điểm (MongoDB Aggregation)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Phân bố số lượng bài nộp theo 7 khoảng điểm từ 0 đến 10
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          Tổng mẫu: {tongLuot} lượt nộp
        </span>
      </div>

      {tongLuot === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Chưa có lượt nộp bài nào cho đề thi này để vẽ biểu đồ phổ điểm.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={duLieuPhoDiem}
              margin={{ top: 12, right: 16, left: -12, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
              <XAxis
                dataKey="nhan"
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip content={<ChuThichBieuDo />} cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }} />
              <Bar dataKey="soLuong" name="Số bài thi" radius={[8, 8, 0, 0]} maxBarSize={54}>
                {duLieuPhoDiem.map((muc, chiSo) => (
                  <Cell
                    key={muc.maKhoang}
                    fill={BANG_MAU_PHO_DIEM[chiSo % BANG_MAU_PHO_DIEM.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};
/*
 * [GHI CHÚ HÀM]: BieuDoPhoDiem (Score Distribution Histogram Component)
 * - Chức năng: Vẽ biểu đồ cột tương tác thể hiện phân bố phổ điểm của đề thi từ dữ liệu MongoDB Aggregation Pipeline ($facet + $switch + $group).
 * - Kiến thức áp dụng: Thư viện Recharts (ResponsiveContainer, BarChart, Bar, Cell, Tooltip), Array.prototype.reduce, Stable List Key (maKhoang).
 */
