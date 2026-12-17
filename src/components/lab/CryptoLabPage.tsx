import { FormEvent, useState } from 'react';
import { ArrowLeft, Code2, KeyRound, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  CrackSimulationResult,
  CryptoStorageMode,
  evaluatePasswordStorage,
  SAMPLE_STORED_ACCOUNTS,
  simulatePasswordCrack,
  StoredPasswordPreview,
} from '../../engines/cryptoEngine';
import { LabPageId } from '../../types/lab';

interface CryptoLabPageProps {
  storageMode: CryptoStorageMode;
  onChangeStorageMode: (mode: CryptoStorageMode) => void;
  onTestCrypto: (mode: CryptoStorageMode) => void;
  onNavigate: (page: LabPageId) => void;
}

const SAMPLE_PASSWORDS = ['123456', 'sv@2026', 'admin123', 'Atbm@2026#Strong'];

export default function CryptoLabPage({
  storageMode,
  onChangeStorageMode,
  onTestCrypto,
  onNavigate,
}: CryptoLabPageProps) {
  const [passwordInput, setPasswordInput] = useState('123456');
  const [preview, setPreview] = useState<StoredPasswordPreview>(() =>
    evaluatePasswordStorage('123456', storageMode)
  );
  const [crackResult, setCrackResult] = useState<CrackSimulationResult | null>(null);

  const handleEvaluate = (overridePwd?: string, overrideMode?: CryptoStorageMode) => {
    const pwd = overridePwd !== undefined ? overridePwd : passwordInput;
    const mode = overrideMode !== undefined ? overrideMode : storageMode;
    const nextPreview = evaluatePasswordStorage(pwd || '123456', mode);
    setPreview(nextPreview);
    setCrackResult(null);
    onTestCrypto(mode);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleEvaluate();
  };

  const handleModeSwitch = (mode: CryptoStorageMode) => {
    onChangeStorageMode(mode);
    handleEvaluate(passwordInput, mode);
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
          <span className="font-semibold text-white">03. Cryptographic Failures</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h1 className="text-lg font-bold text-[#074173]">
            1. Cryptographic Failures là gì?
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Cryptographic Failures là nhóm lỗ hổng liên quan đến việc bảo vệ dữ liệu nhạy cảm (đặc
            biệt là mật khẩu người dùng) không đúng cách: lưu trữ ở dạng văn bản rõ hoặc dùng thuật
            toán băm đã lỗi thời, khiến dữ liệu dễ dàng bị lộ hoặc dò ngược khi cơ sở dữ liệu gặp
            sự cố.
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <h2 className="text-lg font-bold text-[#074173]">2. Nguyên nhân xuất hiện</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Lập trình viên lưu trực tiếp mật khẩu gốc vào cơ sở dữ liệu hoặc dùng các hàm băm nhanh
            như MD5, SHA-1 không có chuỗi ngẫu nhiên (Salt). Kẻ tấn công chỉ mất vài mili-giây để
            tra cứu lại mật khẩu gốc thông qua bảng cầu vồng (Rainbow Table).
          </p>
        </section>

        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#074173]">
                3. Thử nghiệm lưu trữ &amp; băm mật khẩu
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Chọn cơ chế lưu trữ mật khẩu rồi thử kiểm tra giá trị lưu trong cơ sở dữ liệu và khả
                năng dò ngược mật khẩu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'plaintext', label: 'Plaintext (Lỗi nặng)' },
                  { id: 'md5_unsalted', label: 'MD5 không Salt (Yếu)' },
                  { id: 'bcrypt_salted', label: 'Bcrypt + Salt (Vá)' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleModeSwitch(mode.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                    storageMode === mode.id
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
            <label
              htmlFor="crypto-password-input"
              className="block text-sm font-medium text-slate-700"
            >
              Nhập mật khẩu thử nghiệm
            </label>
            <input
              id="crypto-password-input"
              type="text"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Ví dụ: 123456"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="submit"
                  className="rounded-md bg-[#0284c7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
                >
                  Lưu &amp; Tạo chuỗi băm
                </button>
                <button
                  type="button"
                  onClick={() => setCrackResult(simulatePasswordCrack(preview))}
                  className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#074173] transition hover:bg-slate-50"
                >
                  Mô phỏng dò ngược mật khẩu
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Mẫu nhanh:</span>
                {SAMPLE_PASSWORDS.map((pwd) => (
                  <button
                    key={pwd}
                    type="button"
                    onClick={() => {
                      setPasswordInput(pwd);
                      handleEvaluate(pwd);
                    }}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-[#074173] transition hover:border-sky-300 hover:bg-sky-50"
                  >
                    {pwd}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
            <div className="rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-100 space-y-1.5">
              <div>
                <span className="text-slate-400">Mật khẩu gốc: </span>
                <span className="text-amber-300">{preview.plainPassword}</span>
              </div>
              {preview.saltUsed && (
                <div>
                  <span className="text-slate-400">Salt ngẫu nhiên: </span>
                  <span className="text-sky-300">{preview.saltUsed}</span>
                </div>
              )}
              <div className="break-all">
                <span className="text-slate-400">Giá trị lưu trong DB: </span>
                <span
                  className={
                    preview.riskLevel === 'safe' ? 'text-emerald-300' : 'text-rose-300'
                  }
                >
                  {preview.storedValue}
                </span>
              </div>
            </div>

            <div
              className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs ${
                preview.riskLevel === 'safe'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              {preview.riskLevel === 'safe' ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <div>
                <div className="font-semibold">{preview.riskLabel}</div>
                <p className="mt-0.5 leading-relaxed">{preview.explanation}</p>
              </div>
            </div>

            {crackResult && (
              <div
                className={`rounded-lg border px-4 py-3 text-xs ${
                  crackResult.cracked
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <KeyRound className="h-4 w-4" />
                  <span>
                    {crackResult.cracked
                      ? `Dò ngược thành công: "${crackResult.recoveredPassword}" (${crackResult.estimatedTime})`
                      : `Không thể dò trực tiếp (${crackResult.estimatedTime})`}
                  </span>
                </div>
                <div className="mt-1 text-slate-700">
                  Phương pháp: <span className="font-medium">{crackResult.method}</span>
                </div>
                <p className="mt-1 leading-relaxed">{crackResult.explanation}</p>
              </div>
            )}

            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
                Bảng dữ liệu tài khoản mẫu theo chế độ đang chọn
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 font-semibold text-slate-600">
                      <th className="px-4 py-2.5">Tài khoản</th>
                      <th className="px-4 py-2.5">Họ và tên</th>
                      <th className="px-4 py-2.5">Giá trị lưu trong cột password_hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {SAMPLE_STORED_ACCOUNTS.map((acc) => {
                      const val =
                        storageMode === 'plaintext'
                          ? acc.plainPassword
                          : storageMode === 'md5_unsalted'
                            ? acc.md5Hash
                            : acc.bcryptHash;
                      return (
                        <tr key={acc.username} className="hover:bg-slate-50">
                          <td className="px-4 py-2.5 font-mono font-medium text-slate-900">
                            {acc.username}
                          </td>
                          <td className="px-4 py-2.5 text-slate-700">{acc.displayName}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-700 tabular-nums">
                            {val}
                          </td>
                        </tr>
                      );
                    })}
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
            Sử dụng các thuật toán băm chuyên dụng cho mật khẩu có hỗ trợ Salt ngẫu nhiên và điều
            chỉnh chi phí tính toán như <strong>Bcrypt</strong>, <strong>Argon2id</strong> hoặc{' '}
            <strong>scrypt</strong>, đồng thời truyền tải qua giao thức HTTPS (TLS).
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn dễ bị lỗi (Plaintext / MD5 yếu)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-rose-200">
{`// Nguy hiểm: MD5 không Salt, tra ngược tức thì
const hash = crypto.createHash('md5')
  .update(password).digest('hex');`}
              </pre>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Code2 className="h-4 w-4" />
                <span>Mã nguồn đã vá (Bcrypt + Salt ngẫu nhiên)</span>
              </div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
{`// An toàn: Tự sinh Salt riêng và cost factor = 12
const saltRounds = 12;
const hash = await bcrypt.hash(password, saltRounds);`}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
