import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../layouts/DashboardLayout";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from "../api/notificationApi";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [totalNotifications, setTotalNotifications] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);

    try {
      const response = await getMyNotifications();

      if (response.success) {
        setNotifications(response.items);
        setTotalNotifications(response.totalNotifications);
        setUnreadNotifications(response.unreadNotifications);
      }
    } catch (error) {
      console.log("Notifications page error:", error);
      toast.error("Could not load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (notificationId: string) => {
    try {
      await markNotificationRead(notificationId);
      toast.success("Notification marked as read.");
      await loadNotifications();
    } catch (error) {
      console.log("Mark notification read error:", error);
      toast.error("Could not mark notification as read.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const response = await markAllNotificationsRead();

      if (response.success) {
        setNotifications(response.items);
        setTotalNotifications(response.totalNotifications);
        setUnreadNotifications(response.unreadNotifications);
        toast.success("All notifications marked as read.");
      }
    } catch (error) {
      console.log("Mark all notifications read error:", error);
      toast.error("Could not mark all notifications as read.");
    }
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="View platform alerts, inquiry updates and account activity."
    >
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-4 w-40 animate-pulse rounded-full bg-slate-200" />
          <div className="mt-5 h-20 w-full animate-pulse rounded-2xl bg-slate-100" />
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 md:grid-cols-3">
            <SummaryCard
              label="Total Notifications"
              value={totalNotifications}
              icon={<BellIcon />}
            />

            <SummaryCard
              label="Unread Notifications"
              value={unreadNotifications}
              icon={<UnreadIcon />}
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Quick Action
              </p>

              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadNotifications === 0}
                className="mt-4 w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Mark all as read
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Notification Center
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Latest system and account updates.
                </p>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <BellIcon />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-950">
                  No notifications found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  New updates will appear here when something important happens.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((notification) => (
                  <NotificationRow
                    key={notification.notificationId}
                    notification={notification}
                    onMarkRead={handleMarkRead}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

function NotificationRow({
  notification,
  onMarkRead,
}: {
  notification: NotificationItem;
  onMarkRead: (notificationId: string) => void;
}) {
  return (
    <div
      className={`px-6 py-5 ${
        notification.isRead ? "bg-white" : "bg-blue-50/40"
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              notification.isRead
                ? "bg-slate-100 text-slate-500"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            <BellIcon />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-950">
                {notification.title}
              </h3>

              {!notification.isRead && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                  New
                </span>
              )}
            </div>

            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">
              {notification.notificationMessage}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
              <span>{new Date(notification.createdAt).toLocaleString()}</span>

              {notification.notificationType && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-500">
                  {notification.notificationType}
                </span>
              )}
            </div>
          </div>
        </div>

        {!notification.isRead && (
          <button
            type="button"
            onClick={() => onMarkRead(notification.notificationId)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Mark read
          </button>
        )}
      </div>
    </div>
  );
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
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

function UnreadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m22 7-10 6L2 7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M18 4.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        fill="currentColor"
      />
    </svg>
  );
}