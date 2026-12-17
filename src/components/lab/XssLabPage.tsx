import { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Code2, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import { XssDefenseMode, XssEvaluation } from '../../engines/xssEngine';
import { LabPageId } from '../../types/lab';

interface XssLabPageProps {
  inputDraft: string;
  submittedInput: string;
  onChangeInputDraft: (val: string) => void;
  onSubmitTest: (overrideInput?: string) => void;
  defenseMode: XssDefenseMode;
  onChangeDefenseMode: (mode: XssDefenseMode) => void;
  evaluation: XssEvaluation;
  onNavigate: (page: LabPageId) => void;
}

const SAMPLE_XSS_PAYLOADS = [
  { label: 'Văn bản thường', value: 'Tìm tài liệu bảo mật web' },
  { label: '<script> alert', value: '<script>alert("XSS Reflected thành công!")</script>' },
  { label: '<img onerror> cookie', value: '<img src=x onerror="alert(document.cookie)">' },
];

export default function XssLabPage({
  inputDraft,
  submittedInput,
  onChangeInputDraft,
  onSubmitTest,
  defenseMode,
  onChangeDefenseMode,
  evaluation,
  onNavigate,
}: XssLabPageProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitTest();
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
          <span className="font-semibold text-white">02. Cross-Site Scripting (XSS)</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h1 className="text-lg font-bold text-[#074173]">
            1. Cross-Site Scripting (XSS) là gì?
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Cross-Site Scripting (XSS) là lỗ hổng cho phép kẻ tấn công chèn mã JavaScript độc hại
            vào trang web tin cậy. Khi nạn nhân mở trang, trình duyệt tưởng rằng mã đó thuộc về hệ
            thống và thực thi trực tiếp, từ đó có thể đánh cắp Cookie phiên hoặc thay đổi giao diện.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h2 className="text-lg font-bold text-[#074173]">2. Nguyên nhân xuất hiện</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Nguyên nhân chính là ứng dụng nhận dữ liệu từ người dùng (ô tìm kiếm, bình luận) và
            chèn thẳng vào mã HTML / DOM (<code className="font-mono text-xs">innerHTML</code>)
            mà không thực hiện mã hóa thực thể HTML (Output Encoding).
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#074173]">
                3. Thử nghiệm Reflected XSS &amp; Kiểm tra hiển thị đầu ra
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Thử gửi văn bản thường hoặc đoạn mã HTML/JS để quan sát sự khác biệt giữa chế độ
                lỗi và đã vá.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'vulnerable', label: 'Dễ bị tấn công' },
                  { id: 'html_encode', label: 'Mã hóa HTML (Vá)' },
                  { id: 'csp_httponly', label: 'CSP + HttpOnly (Vá)' },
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
            <label htmlFor="xss-test-input" className="block text-sm font-medium text-slate-700">
              Nhập nội dung tìm kiếm / đoạn mã kiểm thử
            </label>
            <input
              id="xss-test-input"
              type="text"
              value={inputDraft}
              onChange={(e) => onChangeInputDraft(e.target.value)}
              placeholder='Ví dụ: <script>alert("XSS")</script>'
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="rounded-md bg-[#0284c7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
                >
                  Kiểm tra hiển thị
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('comments')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284c7] hover:underline"
                >
                  <span>Thử Stored XSS tại mục Bình luận</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Thử nhanh:</span>
                {SAMPLE_XSS_PAYLOADS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onChangeInputDraft(item.value);
                      onSubmitTest(item.value);
                    }}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-[#074173] transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {submittedInput && (
            <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                <span>Kết quả hiển thị trên giao diện: </span>
                <span className="font-mono font-semibold text-slate-900">
                  {evaluation.blockedBy === 'html_encoding'
                    ? evaluation.encodedHtml
                    : submittedInput}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <Terminal className="h-4 w-4 text-[#0284c7]" />
                  <span>Mã DOM trình duyệt nhận được &amp; Nhật ký thực thi</span>
                </div>
                <div className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs text-slate-100">
                  {evaluation.renderedDomPreview}
                </div>
                <div className="mt-2 space-y-1.5">
                  {evaluation.consoleLogs.map((log, idx) => (
                    <div
                      key={idx}
                      className={`rounded-md px-3 py-1.5 font-mono text-xs ${
                        log.level === 'error'
                          ? 'bg-rose-50 text-rose-800'
                          : log.level === 'warn'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {log.message}
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs ${
                  evaluation.executed
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : evaluation.blockedBy !== 'none'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {evaluation.executed ? (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                ) : (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
                )}
                <p className="leading-relaxed">{evaluation.explanation}</p>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h2 className="text-lg font-bold text-[#074173]">
            4. Cách phòng chống &amp; Đối chiếu mã nguồn (Bản vá)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Luôn mã hóa ký tự đặc biệt HTML (<code className="font-mono text-xs">&lt;</code>,{' '}
            <code className="font-mono text-xs">&gt;</code>,{' '}
            <code className="font-mono text-xs">&quot;</code>,{' '}
            <code className="font-mono text-xs">&apos;</code>) trước khi hiển thị ra DOM, kết hợp
            tiêu đề <strong>Content-Security-Policy (CSP)</strong> và cờ{' '}
            <strong>HttpOnly</strong> cho Cookie phiên.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn dễ bị lỗi (Chèn thẳng innerHTML)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-rose-200">
{`// Nguy hiểm: trình duyệt thực thi thẻ <script>
resultBox.innerHTML = "Kết quả: " + userInput;`}
              </pre>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn đã vá (Mã hóa đầu ra + CSP)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
{`// An toàn: hiển thị dưới dạng Text thuần túy
resultBox.textContent = "Kết quả: " + userInput;
// Header: Content-Security-Policy: script-src 'self'`}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
