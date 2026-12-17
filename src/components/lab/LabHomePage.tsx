import { ArrowRight, CheckCircle2, FileDown } from 'lucide-react';
import { LabPageId, LabProgress } from '../../types/lab';

interface LabHomePageProps {
  onNavigate: (page: LabPageId) => void;
  progress: LabProgress;
  guideDownloadUrl: string;
}

const TOPICS: Array<{
  id: LabPageId;
  title: string;
  description: string;
}> = [
  {
    id: 'sqli',
    title: '01. SQL Injection',
    description:
      'Tìm hiểu lỗ hổng SQL Injection, nguyên nhân xuất hiện và cách sử dụng truy vấn có tham số để bảo vệ cơ sở dữ liệu.',
  },
  {
    id: 'xss',
    title: '02. Cross-Site Scripting (XSS)',
    description:
      'Tìm hiểu cách nội dung đầu vào không an toàn có thể ảnh hưởng đến trình duyệt và cách phòng chống bằng mã hóa đầu ra.',
  },
  {
    id: 'crypto',
    title: '03. Cryptographic Failures',
    description:
      'Tìm hiểu rủi ro khi lưu trữ mật khẩu không an toàn và phương pháp bảo vệ bằng thuật toán băm mật khẩu.',
  },
];

export default function LabHomePage({
  onNavigate,
  progress,
  guideDownloadUrl,
}: LabHomePageProps) {
  const completedCount = [
    progress.sqliExploited,
    progress.sqliDefended,
    progress.xssExploited,
    progress.xssDefended,
    progress.cryptoWeakTested,
    progress.cryptoDefended,
  ].filter(Boolean).length;

  return (
    <div>
      <section className="bg-gradient-to-r from-[#073359] via-[#094375] to-[#0b538c] px-4 py-16 text-center text-white sm:py-20">
        <div className="mx-auto max-w-3xl space-y-4">
          <h1 className="text-3xl font-bold tracking-wide text-white sm:text-4xl">
            TRUNG TÂM THỬ NGHIỆM BẢO MẬT
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-sky-100/90 sm:text-base">
            Khám phá các lỗ hổng bảo mật phổ biến trong ứng dụng web, tìm hiểu nguyên nhân và phương
            pháp khắc phục thông qua các ví dụ thử nghiệm trong môi trường mô phỏng an toàn.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="text-center text-xl font-bold tracking-wide text-[#0f2942] sm:text-2xl">
          CÁC CHỦ ĐỀ THỬ NGHIỆM
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TOPICS.map((topic) => (
            <article
              key={topic.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 border-t-[3px] border-t-[#0284c7] bg-white p-7 shadow-[0_4px_16px_rgba(15,23,42,0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
            >
              <div>
                <h3 className="text-lg font-bold text-[#074173]">{topic.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{topic.description}</p>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate(topic.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284c7] transition hover:text-[#0369a1]"
                >
                  <span>Tìm hiểu và thử nghiệm</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white px-6 py-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-[#0284c7]" />
            <span>
              Tiến độ thực hành thử nghiệm &amp; kiểm chứng bản vá:{' '}
              <strong className="font-mono text-[#074173] tabular-nums">
                {completedCount}/6
              </strong>{' '}
              nội dung
            </span>
          </div>

          <a
            href={guideDownloadUrl}
            download="Huong_dan_Web_Security_Lab.docx"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#074173] transition hover:bg-slate-50"
          >
            <FileDown className="h-4 w-4 text-[#0284c7]" />
            <span>Tải tài liệu hướng dẫn (.docx)</span>
          </a>
        </div>
      </section>
    </div>
  );
}
