import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ease-out ${
    isActive
      ? 'bg-ink text-white shadow-xs'
      : 'text-ink hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const isHomePage = pathname === '/' || pathname === '/trang-chu';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-20 border-b border-rule bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link
            to="/"
            className="group inline-flex items-center gap-2.5 text-slate-900 transition-all duration-300"
          >
            {/* Icon Logo SVG */}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-[-3deg]">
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
                {/* Khung sổ bo góc */}
                <rect x="4" y="3" width="16" height="18" rx="3" />
                {/* 3 cột biểu đồ điểm tăng dần */}
                <path d="M8 16v-3" />
                <path d="M12 16v-6" />
                <path d="M16 16v-8" />
              </svg>
            </div>

            {/* Chữ thương hiệu */}
            <div className="flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight text-slate-800 transition-colors duration-200 group-hover:text-blue-600">
                Sổ Điểm
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                Learning analytics
              </span>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-1" aria-label="Điều hướng chính">
            <NavLink to="/tinh-gpa" end className={navClass}>Tính GPA</NavLink>
            <NavLink to="/cong-cu" className={navClass}>Công cụ</NavLink>
            <NavLink to="/bang-diem-cua-toi" className={navClass}>Bảng điểm của tôi</NavLink>
            {user ? (
              <button type="button" onClick={logout} className="btn-ghost ml-2 !py-1.5">
                Đăng xuất
              </button>
            ) : (
              <Link to="/dang-nhap" className="btn-primary ml-2 !py-1.5">Đăng nhập</Link>
            )}
          </nav>
        </div>
      </header>

      <main
        className={
          isHomePage
            ? 'w-full flex-1 bg-white'
            : 'mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12'
        }
      >
        <Outlet />
      </main>

      <footer className="relative z-10 w-full bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 text-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Cột 1: Logo + Thương hiệu + Mạng xã hội */}
            <div className="space-y-4">
              <Link to="/" className="group inline-flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white shadow-sm backdrop-blur-xs transition-all duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-white/25">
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
                    <rect x="4" y="3" width="16" height="18" rx="3" />
                    <path d="M8 16v-3" />
                    <path d="M12 16v-6" />
                    <path d="M16 16v-8" />
                  </svg>
                </div>
                <span className="text-lg font-extrabold tracking-tight text-white transition-colors duration-200 group-hover:text-blue-200">
                  Sổ Điểm
                </span>
              </Link>

              <p className="text-xs leading-relaxed text-slate-300/90 sm:text-sm">
                Cung cấp các công cụ tính GPA, quản lý bảng điểm và phân tích kết quả học tập
                hỗ trợ sinh viên học tập hiệu quả.
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                {/* Facebook */}
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="group flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-105 hover:bg-blue-600 hover:shadow-md"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4 transition-transform duration-200 ease-out group-hover:scale-105"
                  >
                    <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.2h2.8V22h3.2z" />
                  </svg>
                </a>

                {/* Twitter */}
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="group flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-105 hover:bg-sky-500 hover:shadow-md"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4 transition-transform duration-200 ease-out group-hover:scale-105"
                  >
                    <path d="M22 5.8a8.5 8.5 0 0 1-2.4.7 4.2 4.2 0 0 0 1.8-2.3 8.4 8.4 0 0 1-2.7 1 4.2 4.2 0 0 0-7.2 3.8A12 12 0 0 1 3.2 4.7a4.2 4.2 0 0 0 1.3 5.6 4.2 4.2 0 0 1-1.9-.5v.1a4.2 4.2 0 0 0 3.4 4.1 4.2 4.2 0 0 1-1.9.1 4.2 4.2 0 0 0 3.9 2.9A8.5 8.5 0 0 1 2 19.3a12 12 0 0 0 6.5 1.9c7.8 0 12.1-6.5 12.1-12.1v-.6A8.6 8.6 0 0 0 22 5.8z" />
                  </svg>
                </a>

                {/* Telegram */}
                <a
                  href="https://telegram.org"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Telegram"
                  className="group flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-1 hover:scale-105 hover:bg-blue-500 hover:shadow-md"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-4 w-4 transition-transform duration-200 ease-out group-hover:scale-105"
                  >
                    <path d="M21.5 4.2a1 1 0 0 0-1.1-.2L3.2 10.8a1 1 0 0 0 .1 1.9l4.3 1.4 1.7 5.3a1 1 0 0 0 1.7.4l2.4-2.5 4.6 3.4a1 1 0 0 0 1.6-.6l3-17.2a1 1 0 0 0-.5-1.3zM8.9 13.4l8.8-5.5-6.9 6.7-.3 2.8-1.6-4z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Cột 2: Liên kết nhanh */}
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-white">Sổ Điểm</div>
              <ul className="space-y-2 text-xs text-slate-300/90 sm:text-sm">
                <li>
                  <Link to="/" className="inline-block transition-all duration-200 ease-out hover:translate-x-1 hover:text-white">
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link to="/tinh-gpa" className="inline-block transition-all duration-200 ease-out hover:translate-x-1 hover:text-white">
                    Tính điểm GPA
                  </Link>
                </li>
                <li>
                  <Link to="/cong-cu" className="inline-block transition-all duration-200 ease-out hover:translate-x-1 hover:text-white">
                    Công cụ hỗ trợ
                  </Link>
                </li>
                <li>
                  <Link to="/bang-diem-cua-toi" className="inline-block transition-all duration-200 ease-out hover:translate-x-1 hover:text-white">
                    Bảng điểm của tôi
                  </Link>
                </li>
              </ul>
            </div>

            {/* Cột 3: Chuyên mục */}
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-white">Chuyên mục</div>
            </div>

            {/* Cột 4: Liên hệ (có icon hộp vuông giống mẫu) */}
            <div className="space-y-3">
              <div className="text-sm font-bold text-white">Liên hệ</div>
              <ul className="space-y-2.5 text-xs text-slate-300/90 sm:text-sm">
                <li className="group flex items-center gap-2.5 transition-transform duration-200 ease-out hover:translate-x-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-300 transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-white/20 group-hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <span className="transition-colors duration-200 group-hover:text-white">contact@sodiem.edu.vn</span>
                </li>
                <li className="group flex items-center gap-2.5 transition-transform duration-200 ease-out hover:translate-x-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-300 transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-white/20 group-hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <span className="transition-colors duration-200 group-hover:text-white">0123456789</span>
                </li>
                <li className="group flex items-center gap-2.5 transition-transform duration-200 ease-out hover:translate-x-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-300 transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-white/20 group-hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  <span className="transition-colors duration-200 group-hover:text-white">Đà Nẵng</span>
                </li>
                <li className="group flex items-center gap-2.5 transition-transform duration-200 ease-out hover:translate-x-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-blue-300 transition-all duration-200 ease-out group-hover:scale-105 group-hover:bg-white/20 group-hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </span>
                  <span className="transition-colors duration-200 group-hover:text-white">24/7 cập nhật tính năng</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
            <span>© 2026 Sổ Điểm. Tất cả quyền được bảo lưu.</span>
            <span>Kết quả mang tính tham khảo. Hãy đối chiếu với quy chế đào tạo của trường bạn.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}