import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  getBuyerDashboardStats,
  type BuyerDashboardStats,
} from "../../api/buyerApi";

export default function BuyerDashboardPage() {
  const [stats, setStats] = useState<BuyerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getBuyerDashboardStats();
        setStats(data);
      } catch (error) {
        console.log("Buyer dashboard stats error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  return (
    <DashboardLayout
      title="Buyer Dashboard"
      subtitle="Overview of your inquiries, responses, saved properties and recent activity."
    >
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />
              <div className="mt-5 h-8 w-16 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Buyer Summary
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                    Track your property search activity
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                    View your inquiries, seller responses, closed requests and
                    property activity from one clean buyer workspace.
                  </p>
                </div>

                <div className="min-w-[160px] rounded-2xl bg-slate-950 p-5 text-white">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
                    Total Inquiries
                  </p>
                  <p className="mt-2 text-4xl font-semibold">
                    {stats?.totalInquiries ?? 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Response Status
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-slate-950">
                    Inquiry progress
                  </h3>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <MailIcon />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <SmallBox label="New" value={stats?.newInquiries ?? 0} />
                <SmallBox
                  label="Contacted"
                  value={stats?.contactedInquiries ?? 0}
                />
              </div>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Total Inquiries"
              value={stats?.totalInquiries ?? 0}
              description="All property inquiries sent by you"
              icon={<MailIcon />}
              color="blue"
            />

            <MetricCard
              label="New"
              value={stats?.newInquiries ?? 0}
              description="Requests waiting for seller response"
              icon={<ClockIcon />}
              color="amber"
            />

            <MetricCard
              label="Contacted"
              value={stats?.contactedInquiries ?? 0}
              description="Inquiries marked as contacted"
              icon={<CheckIcon />}
              color="green"
            />

            <MetricCard
              label="Closed"
              value={stats?.closedInquiries ?? 0}
              description="Closed inquiry requests"
              icon={<ArchiveIcon />}
              color="slate"
            />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">
                    Buyer Actions
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Key tasks for finding and managing properties.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <ActionCard
                  title="Browse properties"
                  description="Explore approved live listings from the public website."
                />
                <ActionCard
                  title="Send inquiry"
                  description="Open a property detail page and send interest to seller."
                />
                <ActionCard
                  title="Track responses"
                  description="Follow inquiry status changes from your dashboard."
                />
                <ActionCard
                  title="Use notifications"
                  description="Receive updates when inquiry status changes."
                />
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 p-6 text-white shadow-sm">
              <p className="text-sm font-medium text-slate-300">
                Buyer Workspace
              </p>
              <h3 className="mt-2 text-2xl font-semibold">Connected</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                Buyer dashboard is connected with the live backend API and
                reflects your real inquiry data.
              </p>

              <div className="mt-5 space-y-2">
                <HealthRow label="Account" value="Active" />
                <HealthRow label="Inquiries" value="Synced" />
                <HealthRow label="Notifications" value="Enabled" />
              </div>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

function MetricCard({
  label,
  value,
  description,
  icon,
  color,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  color: "blue" | "green" | "amber" | "slate";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[color]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-4 text-sm leading-5 text-slate-500">{description}</p>
    </div>
  );
}

function SmallBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function ActionCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-1 text-sm leading-5 text-slate-500">{description}</p>
    </div>
  );
}

function HealthRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
      <span className="text-sm text-slate-300">{label}</span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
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

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 6v6l4 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="m5 12 4 4L19 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArchiveIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M3 4h18v4H3V4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M10 12h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}