import { useState, useRef, useEffect } from 'react';
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, Bell, User as UserIcon } from 'lucide-react';
import { Link, useRouter } from '../lib/router.tsx';
import { useAuth, getDashboardPathForRole } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { apiRequest } from '../lib/api.ts';
import type { AppNotification } from '../../shared/types.ts';
import { BrandMark } from './ui/Primitives.tsx';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Catering Services', to: '/packages' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { pathname, navigate } = useRouter();
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    apiRequest<{ items: AppNotification[]; unreadCount: number }>('/api/notifications')
      .then((res) => {
        setNotifications(res.items);
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {});
  }, [user, pathname]);

  const handleMarkRead = async () => {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // silent
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
      setMobileOpen(false);
      showToast('You have been logged out.', 'success');
      navigate('/');
    } catch {
      showToast('Could not log out cleanly.', 'error');
    }
  };

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6E3] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark & single-line wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#141917]"
          ariaLabel="CaterPro Home"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0">
            CaterPro
          </span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
                isActive(link.to)
                  ? 'border-[#0F5132] text-[#141917]'
                  : 'border-transparent text-[#434E49] hover:text-[#141917] hover:border-[#CDD4CF]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Auth actions or User dropdown */}
        <div className="flex items-center gap-3 shrink-0" ref={dropdownRef}>
          {!user ? (
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-[#141917] hover:text-[#0F5132] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-[#0F5132] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A3C25] transition-colors whitespace-nowrap shrink-0"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMenuOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-md text-[#434E49] hover:bg-[#F6F7F5] hover:text-[#141917] transition-colors"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B45309]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-12 top-11 w-80 rounded-lg border border-[#E2E6E3] bg-white shadow-lg overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#E2E6E3] px-4 py-2.5">
                    <span className="text-xs font-semibold text-[#141917]">Updates</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkRead}
                        className="text-xs text-[#0F5132] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF1EF]">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-[#5F6B66]">No updates yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full px-4 py-3 text-left hover:bg-[#F6F7F5] transition-colors ${
                            !n.read ? 'bg-[#ECF4F0]/50' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-[#141917]">{n.title}</p>
                          <p className="mt-0.5 text-xs text-[#434E49] leading-relaxed">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-md border border-[#E2E6E3] px-2.5 py-1.5 text-sm hover:bg-[#F6F7F5] transition-colors whitespace-nowrap shrink-0"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F5132] text-xs font-semibold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate font-medium text-[#141917]">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-[#5F6B66]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-11 w-56 rounded-lg border border-[#E2E6E3] bg-white py-1.5 shadow-lg">
                  <div className="border-b border-[#EEF1EF] px-4 py-2">
                    <p className="truncate text-sm font-medium text-[#141917]">{user.name}</p>
                    <p className="truncate text-xs text-[#5F6B66] capitalize">{user.role} account</p>
                  </div>
                  <Link
                    to={getDashboardPathForRole(user.role)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#141917] hover:bg-[#F6F7F5]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#0F5132]" />
                    Dashboard
                  </Link>
                  <Link
                    to={`${getDashboardPathForRole(user.role)}/profile`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#141917] hover:bg-[#F6F7F5]"
                  >
                    <UserIcon className="h-4 w-4 text-[#5F6B66]" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#B91C1C] hover:bg-[#FDF2F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-md text-[#141917] hover:bg-[#F6F7F5] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E6E3] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                  isActive(link.to)
                    ? 'bg-[#ECF4F0] text-[#0F5132]'
                    : 'text-[#434E49] hover:bg-[#F6F7F5]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-[#E2E6E3] pt-4 flex flex-col gap-2">
            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md border border-[#CDD4CF] px-4 py-2.5 text-center text-sm font-medium text-[#141917]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#0F5132] px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={getDashboardPathForRole(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#0F5132] px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-[#E2E6E3] px-4 py-2.5 text-center text-sm font-medium text-[#B91C1C]"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
