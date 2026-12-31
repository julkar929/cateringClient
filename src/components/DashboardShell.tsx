import { useState, type ReactNode } from 'react';
import { Menu, X, LogOut, ArrowLeft } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { BrandMark } from './ui/Primitives.tsx';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: ReactNode;
  exact?: boolean;
}

export function DashboardShell({
  portalLabel,
  title,
  subtitle,
  navItems,
  headerAction,
  children,
}: {
  portalLabel: string;
  title: string;
  subtitle?: string;
  navItems: SidebarNavItem[];
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  const { pathname, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (item: SidebarNavItem) =>
    item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully.', 'success');
    navigate('/');
  };

  const renderNav = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#E2E6E3] px-5">
          <Link to="/" className="flex items-center gap-2.5 text-[#141917] whitespace-nowrap shrink-0">
            <BrandMark className="h-6 w-6" />
            <span className="font-display text-lg font-semibold tracking-tight">CaterPro</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-[#5F6B66] hover:bg-[#F6F7F5] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <p className="text-xs font-medium text-[#5F6B66]">{portalLabel}</p>
        </div>

        <nav className="space-y-1 px-3" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#ECF4F0] text-[#0F5132]'
                    : 'text-[#434E49] hover:bg-[#F6F7F5] hover:text-[#141917]'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E2E6E3] p-4 space-y-3">
        {user && (
          <div className="flex items-center gap-3 px-1">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover shrink-0"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F5132] text-sm font-semibold text-white shrink-0">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#141917]">{user.name}</p>
              <p className="truncate text-xs text-[#5F6B66]">{user.email}</p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#E2E6E3] px-3 py-2 text-xs font-medium text-[#434E49] hover:bg-[#F6F7F5] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-md border border-[#E2E6E3] px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FDF2F2] transition-colors whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F7F5]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E6E3] bg-white lg:block lg:sticky lg:top-0 lg:h-screen">
        {renderNav()}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#141917]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] border-r border-[#E2E6E3] bg-white">
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-[#E2E6E3] bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard sidebar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E2E6E3] text-[#141917] lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold text-[#141917] sm:text-xl">
                {title}
              </h1>
              {subtitle && (
                <p className="truncate text-xs text-[#5F6B66]">{subtitle}</p>
              )}
            </div>
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
