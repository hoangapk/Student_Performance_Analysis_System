import { Link } from 'react-router-dom';

export default function HomePage() {
  const features = [
    {
      title: 'Dễ Sử Dụng',
      description: 'Giao diện thân thiện',
      bgColor: 'bg-blue-600',
      shadowColor: 'shadow-blue-500/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      ),
    },
    {
      title: 'Nhanh Chóng',
      description: 'Xử lý tức thì',
      bgColor: 'bg-indigo-600',
      shadowColor: 'shadow-indigo-500/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      ),
    },
    {
      title: 'An Toàn',
      description: 'Bảo mật dữ liệu',
      bgColor: 'bg-purple-600',
      shadowColor: 'shadow-purple-500/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      ),
    },
  ];

  const studyTools = [
    {
      title: 'Tính điểm GPA',
      description:
        'Tính toán điểm GPA, theo dõi tín chỉ và phân tích kết quả học tập trực quan theo từng học kỳ.',
      to: '/tinh-gpa',
      iconBg: 'bg-emerald-500 shadow-emerald-500/25',
      linkColor: 'text-emerald-600 hover:text-emerald-700',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="10" x2="10" y2="10" />
          <line x1="12" y1="10" x2="16" y2="10" />
          <line x1="8" y1="14" x2="10" y2="14" />
          <line x1="12" y1="14" x2="16" y2="14" />
        </svg>
      ),
    },

    {
      title: 'Công cụ sinh viên',
      description:
        'Khám phá thêm các tiện ích hỗ trợ tính điểm mục tiêu, quy đổi điểm và ôn tập nhanh.',
      to: '/cong-cu',
      iconBg: 'bg-orange-500 shadow-orange-500/25',
      linkColor: 'text-rose-600 hover:text-rose-700',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      ),
    },
    {
      title: 'Bảng điểm của tôi',
      description:
        'Lưu trữ và quản lý danh sách môn học, điểm số cá nhân để xem biểu đồ xu hướng điểm số, đánh giá năng lực từng môn và nhận gợi ý học tập thông minh.',
      to: '/bang-diem-cua-toi',
      iconBg: 'bg-blue-600 shadow-blue-600/25',
      linkColor: 'text-blue-600 hover:text-blue-700',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-white"
        >
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          <path d="M8 7h8" />
          <path d="M8 11h6" />
        </svg>
      ),
    }
  ];

  const stats = [
    {
      value: '5000+',
      label: 'Sinh viên sử dụng',
      valueColor: 'text-blue-600',
      iconBg: 'bg-blue-600 shadow-blue-600/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-white"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      value: '100+',
      label: 'Trường đại học',
      valueColor: 'text-indigo-600',
      iconBg: 'bg-indigo-600 shadow-indigo-600/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-white"
        >
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
          <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
      ),
    },
    {
      value: '99%',
      label: 'Độ chính xác',
      valueColor: 'text-emerald-600',
      iconBg: 'bg-emerald-600 shadow-emerald-600/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-white"
        >
          <path d="M3 3v18h18" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </svg>
      ),
    },
    {
      value: '24/7',
      label: 'Hỗ trợ',
      valueColor: 'text-orange-500',
      iconBg: 'bg-orange-500 shadow-orange-500/25',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4 text-white"
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-full bg-white">
      {/* Hero Section */}
      <section className="relative isolate w-full overflow-hidden bg-gradient-to-br from-blue-50/90 via-indigo-50/50 to-purple-50/90 px-4 pt-12 pb-24 sm:px-8 sm:pt-16 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 z-0 h-72 w-72 rounded-full bg-blue-300/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-8 z-0 h-72 w-72 rounded-full bg-purple-300/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 transition-transform duration-300 ease-out hover:scale-105">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </div>

          <h1 className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-3xl leading-tight font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-[1.18]">
            Sổ Điểm - Hỗ Trợ
            <br />
            Học Tập và Nghiên Cứu
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Cung cấp các công cụ tính GPA, theo dõi bảng điểm và phân tích kết quả học tập trực
            quan, giúp sinh viên chủ động lập kế hoạch học tập hiệu quả.
          </p>

          <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
            {features.map((item) => (
              <div
                key={item.title}
                className="group flex flex-col items-center rounded-2xl border border-slate-100 bg-white px-5 py-6 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`mb-3.5 flex h-10 w-10 items-center justify-center rounded-xl ${item.bgColor} shadow-sm ${item.shadowColor} transition-transform duration-200 group-hover:scale-105`}
                >
                  {item.icon}
                </div>
                <h2 className="text-sm font-bold text-slate-800">{item.title}</h2>
                <p className="mt-1 text-xs text-slate-500">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Đường cong uốn nhẹ ở đáy nền Hero giống mẫu */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 90"
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 h-12 w-full text-white sm:h-16"
        >
          <path
            d="M0,45 C420,92 1020,92 1440,45 L1440,90 L0,90 Z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* Công cụ hỗ trợ học tập */}
      <section className="relative z-10 w-full bg-white px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Công cụ hỗ trợ học tập
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
              Bộ công cụ miễn phí giúp bạn tính toán điểm số và phân tích kết quả học tập một cách
              nhanh chóng
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {studyTools.map((tool) => (
              <div
                key={tool.title}
                className="group flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:border-slate-200 hover:shadow-md"
              >
                <div>
                  <div
                    className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${tool.iconBg} shadow-sm transition-transform duration-200 group-hover:scale-105`}
                  >
                    {tool.icon}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    to={tool.to}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${tool.linkColor}`}
                  >
                    <span>Sử dụng ngay</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Được tin tưởng bởi sinh viên Việt Nam */}
      <section className="relative z-10 w-full bg-gradient-to-br from-blue-50/90 via-indigo-50/60 to-purple-50/90 px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-500/25">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Được tin tưởng bởi sinh viên Việt Nam
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Hàng nghìn sinh viên từ các trường đại học trên toàn quốc đã sử dụng các công cụ của
            chúng tôi để hỗ trợ việc học tập và nghiên cứu.
          </p>

          <div className="mt-10 grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
              <div
                key={item.label}
                className="group flex flex-col items-start rounded-2xl border border-white/80 bg-white/95 p-6 text-left shadow-sm transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className={`mb-4 flex h-9 w-9 items-center justify-center rounded-lg ${item.iconBg} shadow-sm transition-transform duration-200 group-hover:scale-105`}
                >
                  {item.icon}
                </div>
                <div className={`text-2xl font-extrabold tracking-tight sm:text-3xl ${item.valueColor}`}>
                  {item.value}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}