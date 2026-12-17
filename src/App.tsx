import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import {
  evaluateSqli,
  SqliDefenseMode,
  SqliEvaluationResult,
} from './engines/sqliEngine';
import {
  evaluateXss,
  XssDefenseMode,
  XssEvaluation,
} from './engines/xssEngine';
import { CryptoStorageMode } from './engines/cryptoEngine';
import {
  INITIAL_LAB_PROGRESS,
  LabComment,
  LabPageId,
  LabProgress,
  LabUser,
  StolenCookieRecord,
} from './types/lab';
import LabHomePage from './components/lab/LabHomePage';
import SqliLabPage from './components/lab/SqliLabPage';
import XssLabPage from './components/lab/XssLabPage';
import CryptoLabPage from './components/lab/CryptoLabPage';
import CommentsPage from './components/lab/CommentsPage';
import ProfileAndLoginPage from './components/lab/ProfileAndLoginPage';

const PROGRESS_STORAGE_KEY = 'web_security_lab_progress_v1';

const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = RAW_BASE.endsWith('/') ? RAW_BASE.slice(0, -1) : RAW_BASE;

const PAGE_PATHS: Record<LabPageId, string> = {
  home: '/',
  profile: '/trang-ca-nhan',
  comments: '/binh-luan',
  login: '/dang-nhap',
  sqli: '/sql-injection',
  xss: '/xss',
  crypto: '/cryptographic-failures',
};

const PAGE_TITLES: Record<LabPageId, string> = {
  home: 'Web Security Lab — Trung tâm Thử nghiệm Bảo mật',
  profile: 'Trang cá nhân — Web Security Lab',
  comments: 'Bình luận — Web Security Lab',
  login: 'Đăng nhập — Web Security Lab',
  sqli: '01. SQL Injection — Web Security Lab',
  xss: '02. Cross-Site Scripting (XSS) — Web Security Lab',
  crypto: '03. Cryptographic Failures — Web Security Lab',
};

function stripBasePrefix(pathname: string): string {
  if (BASE_PREFIX && pathname.startsWith(BASE_PREFIX)) {
    const rest = pathname.slice(BASE_PREFIX.length);
    return rest || '/';
  }
  return pathname || '/';
}

function buildFullPath(routePath: string): string {
  if (routePath === '/') {
    return `${BASE_PREFIX}/`;
  }
  return `${BASE_PREFIX}${routePath}`;
}

function parseRouteFromLocation(): LabPageId {
  const clean = stripBasePrefix(window.location.pathname).replace(/\/+$/, '') || '/';
  if (clean === '/trang-ca-nhan') return 'profile';
  if (clean === '/binh-luan') return 'comments';
  if (clean === '/dang-nhap') return 'login';
  if (clean === '/sql-injection') return 'sqli';
  if (clean === '/xss') return 'xss';
  if (clean === '/cryptographic-failures') return 'crypto';
  return 'home';
}

const INITIAL_COMMENTS: LabComment[] = [
  {
    id: 'c1',
    author: 'Nguyễn Minh An',
    role: 'Thành viên',
    time: '09:15',
    content:
      'Để phòng chống XSS hiệu quả, cần mã hóa các ký tự đặc biệt HTML trước khi đưa dữ liệu người dùng vào trang web.',
  },
  {
    id: 'c2',
    author: 'Trần Thu Phương',
    role: 'Thành viên',
    time: '09:40',
    content:
      'Mọi người thử chuyển đổi qua lại giữa chế độ Dễ bị tấn công và Mã hóa HTML để xem sự khác nhau của trình duyệt nhé.',
  },
];

function nowTimeLabel(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

export default function App() {
  const initialPage = useMemo(() => parseRouteFromLocation(), []);
  const [activePage, setActivePage] = useState<LabPageId>(initialPage);

  const [currentUser, setCurrentUser] = useState<LabUser | null>({
    username: 'nguyen_nhai',
    displayName: 'Nguyễn Thị Nhài',
    role: 'user',
  });

  // SQL Injection states
  const [sqliDefenseMode, setSqliDefenseMode] = useState<SqliDefenseMode>('vulnerable');
  const [sqliSearchDraft, setSqliSearchDraft] = useState('');
  const [submittedSqliSearch, setSubmittedSqliSearch] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [lastLoginResult, setLastLoginResult] = useState<SqliEvaluationResult | null>(null);

  // XSS states
  const [xssDefenseMode, setXssDefenseMode] = useState<XssDefenseMode>('vulnerable');
  const [xssInputDraft, setXssInputDraft] = useState('');
  const [submittedXssInput, setSubmittedXssInput] = useState('');
  const [commentDraft, setCommentDraft] = useState('');
  const [comments, setComments] = useState<LabComment[]>(INITIAL_COMMENTS);
  const [lastCommentEval, setLastCommentEval] = useState<XssEvaluation | null>(null);
  const [activeAlertText, setActiveAlertText] = useState<string | null>(null);
  const [stolenCookies, setStolenCookies] = useState<StolenCookieRecord[]>([]);

  // Cryptographic Failures states
  const [cryptoStorageMode, setCryptoStorageMode] = useState<CryptoStorageMode>('plaintext');

  const [progress, setProgress] = useState<LabProgress>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_LAB_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_LAB_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage error
    }
  }, [progress]);

  useEffect(() => {
    document.title = PAGE_TITLES[activePage];
  }, [activePage]);

  useEffect(() => {
    const onPopState = () => {
      setActivePage(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (page: LabPageId) => {
    setActivePage(page);
    const targetUrl = buildFullPath(PAGE_PATHS[page]);
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ page }, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sqliSearchResult = useMemo(
    () => evaluateSqli('account_search', sqliDefenseMode, submittedSqliSearch),
    [sqliDefenseMode, submittedSqliSearch]
  );

  const xssReflectedEval = useMemo(
    () => evaluateXss(submittedXssInput, xssDefenseMode, 'reflected'),
    [submittedXssInput, xssDefenseMode]
  );

  const handleSqliAccountSearch = (overrideQuery?: string) => {
    const effective = overrideQuery !== undefined ? overrideQuery : sqliSearchDraft;
    setSubmittedSqliSearch(effective);
    const evalRes = evaluateSqli('account_search', sqliDefenseMode, effective);
    if (evalRes.status === 'exploited') {
      setProgress((prev) => ({ ...prev, sqliExploited: true }));
    } else if (evalRes.status === 'blocked' && sqliDefenseMode === 'prepared') {
      setProgress((prev) => ({ ...prev, sqliDefended: true }));
    }
  };

  const handleLoginSubmit = (overrideUser?: string, overridePass?: string) => {
    const userVal = overrideUser !== undefined ? overrideUser : loginUsername;
    const passVal = overridePass !== undefined ? overridePass : loginPassword;
    const result = evaluateSqli('login', sqliDefenseMode, userVal, passVal);
    setLastLoginResult(result);

    if (result.loggedInUser) {
      setCurrentUser(result.loggedInUser);
      navigateTo('profile');
    }

    if (result.status === 'exploited') {
      setProgress((prev) => ({ ...prev, sqliExploited: true }));
    } else if (result.status === 'blocked' && sqliDefenseMode === 'prepared') {
      setProgress((prev) => ({ ...prev, sqliDefended: true }));
    }
  };

  const handleXssTestSubmit = (overrideInput?: string) => {
    const effective = overrideInput !== undefined ? overrideInput : xssInputDraft;
    setSubmittedXssInput(effective);
    const evaluation = evaluateXss(effective, xssDefenseMode, 'reflected');

    if (evaluation.executed) {
      setProgress((prev) => ({ ...prev, xssExploited: true }));
      if (evaluation.triggeredAlertText) {
        setActiveAlertText(evaluation.triggeredAlertText);
      }
      if (evaluation.exfiltratedCookie) {
        setStolenCookies((prev) => [
          {
            time: nowTimeLabel(),
            cookie: evaluation.exfiltratedCookie!,
            source: 'Reflected XSS',
          },
          ...prev,
        ]);
      }
    } else if (evaluation.hasXssVector && evaluation.blockedBy !== 'none') {
      setProgress((prev) => ({ ...prev, xssDefended: true }));
    }
  };

  const handleCommentSubmit = (overrideComment?: string) => {
    const content = (overrideComment !== undefined ? overrideComment : commentDraft).trim();
    if (!content) return;

    const evaluation = evaluateXss(content, xssDefenseMode, 'stored');
    setLastCommentEval(evaluation);

    const newComment: LabComment = {
      id: `c-${Date.now()}`,
      author: currentUser ? currentUser.displayName : 'Khách',
      role: currentUser ? currentUser.role : 'guest',
      time: nowTimeLabel(),
      content: evaluation.blockedBy === 'html_encoding' ? evaluation.encodedHtml : content,
      isPayload: evaluation.hasXssVector,
    };

    setComments((prev) => [newComment, ...prev]);
    if (overrideComment === undefined) {
      setCommentDraft('');
    }

    if (evaluation.executed) {
      setProgress((prev) => ({ ...prev, xssExploited: true }));
      if (evaluation.triggeredAlertText) {
        setActiveAlertText(evaluation.triggeredAlertText);
      }
      if (evaluation.exfiltratedCookie) {
        setStolenCookies((prev) => [
          {
            time: nowTimeLabel(),
            cookie: evaluation.exfiltratedCookie!,
            source: 'Stored XSS (Bình luận)',
          },
          ...prev,
        ]);
      }
    } else if (evaluation.hasXssVector && evaluation.blockedBy !== 'none') {
      setProgress((prev) => ({ ...prev, xssDefended: true }));
    }
  };

  const handleCryptoTest = (mode: CryptoStorageMode) => {
    if (mode === 'bcrypt_salted') {
      setProgress((prev) => ({ ...prev, cryptoDefended: true }));
    } else {
      setProgress((prev) => ({ ...prev, cryptoWeakTested: true }));
    }
  };

  const guideDownloadUrl = buildFullPath('/huong-dan-web-security-lab.docx');

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] text-slate-900">
      <header className="sticky top-0 z-30 bg-[#082442] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-wide text-[#38bdf8] transition hover:text-sky-300"
          >
            WEB SECURITY LAB
          </button>

          <nav className="flex items-center gap-5 overflow-x-auto text-sm font-medium text-slate-100 sm:gap-7">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`shrink-0 whitespace-nowrap transition hover:text-sky-300 ${
                activePage === 'home' ? 'text-sky-300' : 'text-slate-100'
              }`}
            >
              Trang chủ
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className={`shrink-0 whitespace-nowrap transition hover:text-sky-300 ${
                activePage === 'profile' ? 'text-sky-300' : 'text-slate-100'
              }`}
            >
              Trang cá nhân
            </button>
            <button
              type="button"
              onClick={() => navigateTo('comments')}
              className={`shrink-0 whitespace-nowrap transition hover:text-sky-300 ${
                activePage === 'comments' ? 'text-sky-300' : 'text-slate-100'
              }`}
            >
              Bình luận
            </button>
          </nav>

          <div className="shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentUser(null);
                  setLastLoginResult(null);
                  navigateTo('login');
                }}
                className="shrink-0 whitespace-nowrap text-sm font-medium text-slate-100 transition hover:text-sky-300"
              >
                Đăng xuất
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="shrink-0 whitespace-nowrap rounded-md bg-[#0284c7] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {activePage === 'home' && (
          <LabHomePage
            onNavigate={navigateTo}
            progress={progress}
            guideDownloadUrl={guideDownloadUrl}
          />
        )}

        {activePage === 'sqli' && (
          <SqliLabPage
            query={sqliSearchDraft}
            onChangeQuery={setSqliSearchDraft}
            onSubmitSearch={handleSqliAccountSearch}
            defenseMode={sqliDefenseMode}
            onChangeDefenseMode={setSqliDefenseMode}
            result={sqliSearchResult}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'xss' && (
          <XssLabPage
            inputDraft={xssInputDraft}
            submittedInput={submittedXssInput}
            onChangeInputDraft={setXssInputDraft}
            onSubmitTest={handleXssTestSubmit}
            defenseMode={xssDefenseMode}
            onChangeDefenseMode={setXssDefenseMode}
            evaluation={xssReflectedEval}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'crypto' && (
          <CryptoLabPage
            storageMode={cryptoStorageMode}
            onChangeStorageMode={setCryptoStorageMode}
            onTestCrypto={handleCryptoTest}
            onNavigate={navigateTo}
          />
        )}

        {activePage === 'comments' && (
          <CommentsPage
            currentUser={currentUser}
            commentDraft={commentDraft}
            onChangeCommentDraft={setCommentDraft}
            onSubmitComment={handleCommentSubmit}
            comments={comments}
            defenseMode={xssDefenseMode}
            onChangeDefenseMode={setXssDefenseMode}
            lastEvaluation={lastCommentEval}
            stolenCookies={stolenCookies}
            onNavigate={navigateTo}
          />
        )}

        {(activePage === 'profile' || activePage === 'login') && (
          <ProfileAndLoginPage
            currentUser={currentUser}
            onLogout={() => {
              setCurrentUser(null);
              setLastLoginResult(null);
              navigateTo('login');
            }}
            onNavigate={navigateTo}
            loginUsername={loginUsername}
            loginPassword={loginPassword}
            onChangeUsername={setLoginUsername}
            onChangePassword={setLoginPassword}
            onSubmitLogin={handleLoginSubmit}
            defenseMode={sqliDefenseMode}
            onChangeDefenseMode={setSqliDefenseMode}
            lastLoginResult={lastLoginResult}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6">
          <span>Web Security Lab · Học phần An toàn &amp; Bảo mật Thông tin</span>
          <a
            href={guideDownloadUrl}
            download="Huong_dan_Web_Security_Lab.docx"
            className="font-medium text-[#0284c7] hover:underline"
          >
            Tải hướng dẫn thao tác (.docx)
          </a>
        </div>
      </footer>

      {activeAlertText && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="xss-sim-alert-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-rose-50 p-2 text-rose-700">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-medium text-slate-500">
                  websecuritylab.local thông báo
                </div>
                <h3 id="xss-sim-alert-title" className="mt-0.5 text-base font-bold text-slate-900">
                  Hộp thoại JavaScript (XSS đã thực thi)
                </h3>
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800">
                  {activeAlertText}
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveAlertText(null)}
                className="rounded-md bg-[#0284c7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369a1]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
