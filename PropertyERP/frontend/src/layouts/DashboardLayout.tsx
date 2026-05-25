import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { clearAuthData, getUser } from "../utils/authStorage";
import {
  getMyNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  type NotificationItem,
} from "../api/notificationApi";

type DashboardLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

type NavItem = {
  label: string;
  to: string;
  icon: ReactNode;
  end?: boolean;
  badge?: number;
};

export default function DashboardLayout({
  title,
  subtitle,
  children,
}: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const roleLabel = user?.accountType
    ? user.accountType.charAt(0).toUpperCase() + user.accountType.slice(1)
    : "User";

  const dashboardPath =
    user?.accountType === "admin"
      ? "/admin/dashboard"
      : user?.accountType === "seller"
      ? "/seller/dashboard"
      : "/buyer/dashboard";

  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = [
      {
        label: "Public Website",
        to: "/",
        icon: <GlobeIcon />,
        end: true,
      },
      {
        label: "Dashboard",
        to: dashboardPath,
        icon: <DashboardIcon />,
        end: true,
      },
    ];

    if (user?.accountType === "admin") {
      items.push({
        label: "Website Settings",
        to: "/admin/settings",
        icon: <SettingsIcon />,
        end: true,
      });
    }

    if (user?.accountType === "seller") {
      items.push(
        {
          label: "My Properties",
          to: "/seller/properties",
          icon: <BuildingIcon />,
        },
        {
          label: "Inquiries",
          to: "/seller/inquiries",
          icon: <MailIcon />,
          end: true,
        }
      );
    }

    items.push({
      label: "Notifications",
      to: "/notifications",
      icon: <BellIcon />,
      end: true,
      badge: unreadCount,
    });

    return items;
  }, [dashboardPath, unreadCount, user?.accountType]);

  useEffect(() => {
    loadUnreadCount();
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setNotificationOpen(false);
  }, [location.pathname]);

  const loadUnreadCount = async () => {
    try {
      const response = await getUnreadNotificationCount();

      if (response.success) {
        setUnreadCount(response.unreadCount);
      }
    } catch (error) {
      console.log("Unread notification count error:", error);
    }
  };

  const loadNotifications = async () => {
    setLoadingNotifications(true);

    try {
      const response = await getMyNotifications();

      if (response.success) {
        setNotifications(response.items);
        setUnreadCount(response.unreadNotifications);
      }
    } catch (error) {
      console.log("Notifications error:", error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleNotificationToggle = async () => {
    const nextValue = !notificationOpen;
    setNotificationOpen(nextValue);

    if (nextValue) {
      await loadNotifications();
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const response = await markAllNotificationsRead();

      if (response.success) {
        setNotifications(response.items);
        setUnreadCount(response.unreadNotifications);
        toast.success("Notifications marked as read.");
      }
    } catch (error) {
      console.log("Mark all notifications read error:", error);
      toast.error("Could not mark notifications as read.");
    }
  };

  const handleLogout = () => {
    clearAuthData();
    toast.success("Logged out successfully.");
    navigate("/login");
  };

  const sidebar = (
    <aside className="flex h-full flex-col bg-[#101828] text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#101828] shadow-sm">
            <BuildingIcon />
          </div>

          <div className="min-w-0">
            <p className="truncate text-base font-bold tracking-tight">
              PropertyERP
            </p>
            <p className="truncate text-xs text-slate-300">
              Real Estate Console
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-200 lg:hidden"
          aria-label="Close menu"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <div className="mb-5 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            Signed in
          </p>
          <p className="mt-2 truncate text-sm font-semibold text-white">
            {user?.fullName || "ERP User"}
          </p>
          <p className="mt-1 truncate text-xs text-slate-300">
            {roleLabel} account
          </p>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to + item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-white text-[#101828] shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={[
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                      isActive
                        ? "bg-[#101828] text-white"
                        : "bg-white/10 text-slate-200 group-hover:bg-white/15",
                    ].join(" ")}
                  >
                    {item.icon}
                  </span>

                  <span className="min-w-0 flex-1 truncate">{item.label}</span>

                  {item.badge && item.badge > 0 ? (
                    <span
                      className={[
                        "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-bold",
                        isActive
                          ? "bg-[#101828] text-white"
                          : "bg-white text-[#101828]",
                      ].join(" ")}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-2xl bg-white/[0.06] p-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.18)]" />
            <p className="text-sm font-semibold">System online</p>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Dashboard connected with backend API.
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-950">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:block lg:w-[288px]">
        {sidebar}
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <div className="absolute inset-y-0 left-0 w-[290px] max-w-[88vw] shadow-2xl">
            {sidebar}
          </div>
        </div>
      )}

      <div className="lg:pl-[288px]">
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
          <div className="flex min-h-[72px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden"
                aria-label="Open menu"
              >
                <MenuIcon />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-lg font-bold tracking-tight text-slate-950 sm:text-2xl">
                    {title}
                  </h1>
                </div>
                <p className="mt-0.5 hidden truncate text-sm text-slate-500 sm:block">
                  {subtitle}
                </p>
              </div>
            </div>

            <div className="relative flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleNotificationToggle}
                className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
                aria-label="Notifications"
              >
                <BellIcon />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 top-14 z-50 w-[calc(100vw-24px)] max-w-[390px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    <div>
                      <p className="text-sm font-bold text-slate-950">
                        Notifications
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {unreadCount} unread
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="max-h-[430px] overflow-y-auto">
                    {loadingNotifications ? (
                      <div className="p-5 text-sm text-slate-500">
                        Loading notifications...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                          <BellIcon />
                        </div>
                        <p className="mt-4 text-sm font-bold text-slate-950">
                          No notifications
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          New updates will appear here.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {notifications.slice(0, 8).map((notification) => (
                          <div
                            key={notification.notificationId}
                            className={[
                              "px-5 py-4",
                              notification.isRead
                                ? "bg-white"
                                : "bg-blue-50/60",
                            ].join(" ")}
                          >
                            <div className="flex gap-3">
                              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                                <BellIcon size={17} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-950">
                                  {notification.title}
                                </p>
                                <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">
                                  {notification.notificationMessage}
                                </p>
                                <p className="mt-2 text-xs text-slate-400">
                                  {new Date(
                                    notification.createdAt
                                  ).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 p-4">
                    <Link
                      to="/notifications"
                      onClick={() => setNotificationOpen(false)}
                      className="block rounded-2xl bg-[#101828] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-slate-800"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}

              <div className="hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#101828] text-sm font-bold text-white">
                  {user?.fullName?.charAt(0).toUpperCase() || "U"}
                </div>

                <div className="hidden min-w-0 pr-2 md:block">
                  <p className="max-w-[150px] truncate text-sm font-bold text-slate-950">
                    {user?.fullName || "ERP User"}
                  </p>
                  <p className="text-xs text-slate-500">{roleLabel}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-2xl bg-[#101828] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

function MenuIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M6 6l12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BuildingIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 21V5.8C4 4.8 4.8 4 5.8 4h8.4C15.2 4 16 4.8 16 5.8V21"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16 9h2.2c1 0 1.8.8 1.8 1.8V21"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8 9h4M8 13h4M8 17h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DashboardIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 13h6v7H4v-7ZM14 4h6v16h-6V4ZM4 4h6v5H4V4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3 12h18M12 3c2.2 2.4 3.3 5.4 3.3 9S14.2 18.6 12 21c-2.2-2.4-3.3-5.4-3.3-9S9.8 5.4 12 3Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function BellIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M10 21h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MailIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m22 6-10 7L2 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SettingsIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 0 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 0 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 0 1 7.1 4.3l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 0 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1h.2a2 2 0 0 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1Z"
        stroke="currentColor"
        strokeWidth="1.35"
      />
    </svg>
  );
}