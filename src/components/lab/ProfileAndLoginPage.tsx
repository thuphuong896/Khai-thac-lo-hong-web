import { FormEvent } from 'react';
import { Lock, ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { SqliDefenseMode, SqliEvaluationResult } from '../../engines/sqliEngine';
import { LabPageId, LabUser } from '../../types/lab';

interface ProfileAndLoginPageProps {
  currentUser: LabUser | null;
  onLogout: () => void;
  onNavigate: (page: LabPageId) => void;
  loginUsername: string;
  loginPassword: string;
  onChangeUsername: (val: string) => void;
  onChangePassword: (val: string) => void;
  onSubmitLogin: (overrideUser?: string, overridePass?: string) => void;
  defenseMode: SqliDefenseMode;
  onChangeDefenseMode: (mode: SqliDefenseMode) => void;
  lastLoginResult: SqliEvaluationResult | null;
}

export default function ProfileAndLoginPage({
  currentUser,
  onLogout,
  onNavigate,
  loginUsername,
  loginPassword,
  onChangeUsername,
  onChangePassword,
  onSubmitLogin,
  defenseMode,
  onChangeDefenseMode,
  lastLoginResult,
}: ProfileAndLoginPageProps) {
  if (currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 sm:py-20">
        <div className="rounded-xl border border-slate-200/80 bg-white p-8 text-center shadow-[0_6px_24px_rgba(15,23,42,0.06)] sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-[#074173]">
            ĐĂNG NHẬP THÀNH CÔNG!
          </h1>

          <p className="mt-5 text-base text-slate-600">
            Xin chào, <strong className="font-bold text-slate-800">{currentUser.displayName}</strong>
          </p>

          <p className="mt-2.5 text-sm text-slate-600">
            Vai trò tài khoản: <span className="font-medium text-slate-800">{currentUser.role}</span>
          </p>

          <p className="mt-3 text-sm text-slate-600">
            Bạn đã truy cập vào khu vực thành viên của Web Security Lab.
          </p>

          <div className="mt-6 flex flex-col items-center gap-2.5 text-sm font-medium text-[#0284c7]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:underline"
            >
              Truy cập trung tâm thử nghiệm bảo mật
            </button>
            <button
              type="button"
              onClick={() => onNavigate('comments')}
              className="hover:underline"
            >
              Truy cập khu vực bình luận
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="mt-7 w-full rounded-md bg-[#0084cc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006da8]"
          >
            Đăng xuất
          </button>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-sm font-medium text-[#0284c7] hover:underline"
            >
              Quay lại trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitLogin();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-7 shadow-[0_6px_24px_rgba(15,23,42,0.06)] sm:p-8">
        <h1 className="text-center text-xl font-bold text-[#074173]">
          ĐĂNG NHẬP WEB SECURITY LAB
        </h1>
        <p className="mt-1.5 text-center text-xs text-slate-600">
          Đăng nhập bằng tài khoản thành viên hoặc thử kiểm tra SQL Injection vượt xác thực.
        </p>

        <div className="mt-4 flex items-center justify-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'vulnerable', label: 'Dễ bị tấn công' },
              { id: 'prepared', label: 'Truy vấn có tham số (Vá)' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChangeDefenseMode(mode.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                defenseMode === mode.id
                  ? 'bg-[#0284c7] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="lab-login-user" className="block text-xs font-semibold text-slate-700">
              Tên tài khoản
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="lab-login-user"
                type="text"
                value={loginUsername}
                onChange={(e) => onChangeUsername(e.target.value)}
                placeholder="nguyen_nhai"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#0284c7]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lab-login-pass" className="block text-xs font-semibold text-slate-700">
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="lab-login-pass"
                type="password"
                value={loginPassword}
                onChange={(e) => onChangePassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-[#0284c7]"
              />
            </div>
          </div>

          {lastLoginResult &&
            lastLoginResult.status !== 'success_normal' &&
            lastLoginResult.status !== 'exploited' && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {lastLoginResult.status === 'blocked' ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                )}
                <div>
                  <div className="font-semibold">{lastLoginResult.statusLabel}</div>
                  <p className="mt-0.5">{lastLoginResult.explanation}</p>
                </div>
              </div>
            )}

          <button
            type="submit"
            className="w-full rounded-md bg-[#0084cc] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#006da8]"
          >
            Đăng nhập
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 pt-4 text-xs">
          <button
            type="button"
            onClick={() => {
              onChangeUsername('nguyen_nhai');
              onChangePassword('123456');
              onSubmitLogin('nguyen_nhai', '123456');
            }}
            className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-slate-700 hover:border-sky-300 hover:bg-sky-50"
          >
            nguyen_nhai / 123456
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeUsername("' OR '1'='1' --");
              onChangePassword('bat_ky');
              onSubmitLogin("' OR '1'='1' --", 'bat_ky');
            }}
            className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-rose-700 hover:border-rose-300 hover:bg-rose-50"
          >
            SQLi: &apos; OR &apos;1&apos;=&apos;1&apos; --
          </button>
        </div>
      </div>
    </div>
  );
}
