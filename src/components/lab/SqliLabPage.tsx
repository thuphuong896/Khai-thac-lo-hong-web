import { FormEvent } from 'react';
import { ArrowLeft, Code2, Database, ShieldAlert, ShieldCheck } from 'lucide-react';
import { SqliDefenseMode, SqliEvaluationResult } from '../../engines/sqliEngine';
import { LabPageId } from '../../types/lab';

interface SqliLabPageProps {
  query: string;
  onChangeQuery: (val: string) => void;
  onSubmitSearch: (overrideQuery?: string) => void;
  defenseMode: SqliDefenseMode;
  onChangeDefenseMode: (mode: SqliDefenseMode) => void;
  result: SqliEvaluationResult;
  onNavigate: (page: LabPageId) => void;
}

const SAMPLE_INPUTS = [
  { label: 'nguyen_nhai', value: 'nguyen_nhai' },
  { label: 'admin', value: 'admin' },
  { label: "' OR '1'='1' --", value: "' OR '1'='1' --" },
  {
    label: 'UNION SELECT bảng users',
    value: "' UNION SELECT id, username, password_hash FROM users --",
  },
];

export default function SqliLabPage({
  query,
  onChangeQuery,
  onSubmitSearch,
  defenseMode,
  onChangeDefenseMode,
  result,
  onNavigate,
}: SqliLabPageProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <div>
      <div className="bg-gradient-to-r from-[#073359] via-[#094375] to-[#0b538c] px-4 py-3 text-white sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between text-xs text-sky-100">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 font-medium hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại Trung tâm thử nghiệm</span>
          </button>
          <span className="font-semibold text-white">01. SQL Injection</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h1 className="text-lg font-bold text-[#074173]">1. SQL Injection là gì?</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            SQL Injection là lỗ hổng bảo mật xảy ra khi dữ liệu người dùng nhập vào được xử lý không
            an toàn trong câu lệnh truy vấn cơ sở dữ liệu. Kẻ tấn công có thể chèn thêm cú pháp SQL
            để đọc dữ liệu trái phép hoặc vượt qua bước xác thực đăng nhập.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h2 className="text-lg font-bold text-[#074173]">2. Nguyên nhân xuất hiện</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Nguyên nhân phổ biến là việc ghép trực tiếp dữ liệu đầu vào vào câu lệnh SQL (cộng chuỗi)
            mà không sử dụng các biện pháp xử lý phù hợp như truy vấn có tham số (Prepared Statement).
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#074173]">
                3. Thử nghiệm tìm kiếm tài khoản
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Nhập tên tài khoản đã đăng ký trong hệ thống để kiểm tra khả năng truy vấn dữ liệu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'vulnerable', label: 'Dễ bị tấn công' },
                  { id: 'naive_filter', label: 'Lọc từ khóa thô sơ' },
                  { id: 'prepared', label: 'Truy vấn có tham số (Vá)' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onChangeDefenseMode(mode.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                    defenseMode === mode.id
                      ? 'bg-[#0284c7] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label htmlFor="sqli-account-input" className="block text-sm font-medium text-slate-700">
              Nhập tên tài khoản
            </label>
            <input
              id="sqli-account-input"
              type="text"
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              placeholder="Ví dụ: nguyen_nhai hoặc ' OR '1'='1' --"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="rounded-md bg-[#0284c7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
              >
                Tìm kiếm
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Thử nhanh:</span>
                {SAMPLE_INPUTS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onChangeQuery(item.value);
                      onSubmitSearch(item.value);
                    }}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-[#074173] transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Database className="h-4 w-4 text-[#0284c7]" />
                <span>Câu lệnh SQL thực thi phía máy chủ</span>
              </div>
              <div className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                {result.tokens.map((tok, idx) => {
                  const cls =
                    tok.kind === 'injected'
                      ? 'bg-rose-500/25 font-semibold text-rose-300'
                      : tok.kind === 'comment'
                        ? 'italic text-slate-400'
                        : tok.kind === 'param'
                          ? 'bg-emerald-500/25 font-semibold text-emerald-300'
                          : tok.kind === 'string'
                            ? 'text-amber-300'
                            : 'text-sky-300';
                  return (
                    <span key={idx} className={cls}>
                      {tok.text}
                    </span>
                  );
                })}
              </div>
            </div>

            <div
              className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs ${
                result.status === 'exploited'
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : result.status === 'blocked'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {result.status === 'exploited' ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
              )}
              <div>
                <div className="font-semibold">{result.statusLabel}</div>
                <p className="mt-0.5 leading-relaxed">{result.explanation}</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                      <th className="px-4 py-2.5">{result.columns[0]}</th>
                      <th className="px-4 py-2.5">{result.columns[1]}</th>
                      <th className="px-4 py-2.5">{result.columns[2]}</th>
                      <th className="px-4 py-2.5">{result.columns[3]}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {result.rows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                          Không có bản ghi nào được trả về.
                        </td>
                      </tr>
                    ) : (
                      result.rows.map((row, idx) => (
                        <tr
                          key={`${row.col1}-${idx}`}
                          className={row.sensitive ? 'bg-rose-50/70' : 'hover:bg-slate-50'}
                        >
                          <td className="px-4 py-2.5 font-mono font-medium text-slate-900 tabular-nums">
                            {row.col1}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-800">{row.col2}</td>
                          <td className="px-4 py-2.5 text-slate-700">{row.col3}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-700 tabular-nums">
                            {row.col4}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h2 className="text-lg font-bold text-[#074173]">
            4. Cách phòng chống &amp; Đối chiếu mã nguồn (Bản vá)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Sử dụng <strong>Prepared Statement / Parameterized Query</strong> để tách biệt phần cú
            pháp SQL và giá trị dữ liệu đầu vào. Mọi ký tự đặc biệt từ người dùng chỉ được hiểu là
            dữ liệu thuần túy, không bao giờ bị biên dịch thành lệnh SQL.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn dễ bị lỗi (Ghép chuỗi trực tiếp)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-rose-200">
{`const sql =
  "SELECT id, username, role FROM users " +
  "WHERE username = '" + username + "'";
db.query(sql);`}
              </pre>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn đã vá (Truy vấn có tham số)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
{`const sql =
  "SELECT id, username, role FROM users " +
  "WHERE username = ?";
db.execute(sql, [username]);`}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
