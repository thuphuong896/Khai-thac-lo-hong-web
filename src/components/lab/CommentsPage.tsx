import { FormEvent } from 'react';
import { ArrowLeft, MessageSquare, Send, ShieldAlert, ShieldCheck } from 'lucide-react';
import { XssDefenseMode, XssEvaluation } from '../../engines/xssEngine';
import { LabComment, LabPageId, LabUser, StolenCookieRecord } from '../../types/lab';

interface CommentsPageProps {
  currentUser: LabUser | null;
  commentDraft: string;
  onChangeCommentDraft: (val: string) => void;
  onSubmitComment: (overrideComment?: string) => void;
  comments: LabComment[];
  defenseMode: XssDefenseMode;
  onChangeDefenseMode: (mode: XssDefenseMode) => void;
  lastEvaluation: XssEvaluation | null;
  stolenCookies: StolenCookieRecord[];
  onNavigate: (page: LabPageId) => void;
}

export default function CommentsPage({
  currentUser,
  commentDraft,
  onChangeCommentDraft,
  onSubmitComment,
  comments,
  defenseMode,
  onChangeDefenseMode,
  lastEvaluation,
  stolenCookies,
  onNavigate,
}: CommentsPageProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmitComment();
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
          <span className="font-semibold text-white">Khu vực Bình luận (Stored XSS)</span>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-lg font-bold text-[#074173]">
                Khu vực Bình luận Thành viên (Mô phỏng Stored XSS)
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Đăng với tư cách:{' '}
                <strong className="text-slate-900">
                  {currentUser ? currentUser.displayName : 'Khách'}
                </strong>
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
            <textarea
              rows={3}
              value={commentDraft}
              onChange={(e) => onChangeCommentDraft(e.target.value)}
              placeholder='Nhập bình luận hoặc thử payload như <img src=x onerror="alert(document.cookie)">...'
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none transition focus:border-[#0284c7] focus:ring-2 focus:ring-sky-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-[#0284c7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
              >
                <Send className="h-4 w-4" />
                <span>Đăng bình luận</span>
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Nạp nhanh:</span>
                <button
                  type="button"
                  onClick={() => {
                    const p = '<img src=x onerror="alert(document.cookie)">';
                    onChangeCommentDraft(p);
                    onSubmitComment(p);
                  }}
                  className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-[#074173] hover:border-sky-300 hover:bg-sky-50"
                >
                  Stored XSS lấy Cookie
                </button>
              </div>
            </div>
          </form>

          {lastEvaluation && (
            <div
              className={`mt-5 flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs ${
                lastEvaluation.executed
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : lastEvaluation.blockedBy !== 'none'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {lastEvaluation.executed ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7]" />
              )}
              <p className="leading-relaxed">{lastEvaluation.explanation}</p>
            </div>
          )}

          {stolenCookies.length > 0 && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <div className="font-semibold">Nhật ký Cookie bị thu thập ({stolenCookies.length})</div>
              <ul className="mt-1.5 space-y-1 font-mono">
                {stolenCookies.map((c, idx) => (
                  <li key={idx}>
                    [{c.time}] {c.source}: {c.cookie}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#0f2942]">
            Danh sách bình luận ({comments.length})
          </h2>
          {comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5 text-[#0284c7]" />
                  <span className="font-semibold text-slate-900">{comment.author}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">{comment.role}</span>
                </div>
                <span className="font-mono text-slate-400 tabular-nums">{comment.time}</span>
              </div>
              <p className="mt-2.5 break-words text-sm leading-relaxed text-slate-700">
                {comment.content}
              </p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
