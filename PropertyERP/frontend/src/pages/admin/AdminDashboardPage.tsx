import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  approveAdminProperty,
  getAdminDashboardStats,
  getAdminProperties,
  getAdminReportCharts,
  getAdminReportSummary,
  getRecentCookieConsents,
  getRecentVisitorEvents,
  rejectAdminProperty,
  type AdminChartReport,
  type AdminDailyChartItem,
  type AdminDashboardStats,
  type AdminNameCountChartItem,
  type AdminPropertyItem,
  type AdminReportPeriod,
  type AdminReportSummary,
  type CookieConsentItem,
  type VisitorEventItem,
} from "../../api/adminApi";

type DashboardTab = "overview" | "properties" | "visitors" | "cookies";

function formatNumber(value?: number | null) {
  return new Intl.NumberFormat("en-US").format(Number(value || 0));
}

function formatPrice(value?: number | null, hidePrice?: boolean) {
  if (hidePrice) return "Hidden";
  if (!value && value !== 0) return "Price not set";

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDateTime(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString();
}

function formatListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase();

  if (cleanValue === "sell") return "Sale";
  if (cleanValue === "sale") return "Sale";
  if (cleanValue === "rent") return "Rent";

  return value || "—";
}

function formatEventType(value?: string) {
  return (value || "event").replaceAll("_", " ");
}

function parseDeviceInfo(value?: string | null) {
  if (!value) return "Unknown device";

  try {
    const parsed = JSON.parse(value);

    const browser = parsed.browser || parsed.userAgent || "";
    const platform = parsed.platform || "";
    const language = parsed.language || "";
    const screen = parsed.screen || "";

    return [browser, platform, language, screen].filter(Boolean).join(" · ");
  } catch {
    return value;
  }
}

function getPercent(value: number, total: number) {
  if (!total) return 0;
  return Math.min(Math.round((value / total) * 100), 100);
}

function getSafeDailyItems(items?: AdminDailyChartItem[]) {
  return Array.isArray(items) ? items : [];
}

function getSafeNameItems(items?: AdminNameCountChartItem[]) {
  return Array.isArray(items) ? items : [];
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [summary, setSummary] = useState<AdminReportSummary | null>(null);
  const [charts, setCharts] = useState<AdminChartReport | null>(null);
  const [properties, setProperties] = useState<AdminPropertyItem[]>([]);
  const [visitorEvents, setVisitorEvents] = useState<VisitorEventItem[]>([]);
  const [cookieConsents, setCookieConsents] = useState<CookieConsentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [propertyActionId, setPropertyActionId] = useState<string | null>(null);

  const pendingProperties = useMemo(
    () =>
      properties.filter(
        (item) => item.approvalStatus?.toLowerCase() === "pending"
      ),
    [properties]
  );

  const liveProperties = useMemo(
    () =>
      properties.filter(
        (item) => item.liveStatus?.toLowerCase() === "live"
      ),
    [properties]
  );

  const totalVisitors =
    summary?.visitors.totalVisitorEvents ||
    visitorEvents.length ||
    summary?.today.visitorEvents ||
    0;

  const conversionRate = useMemo(() => {
    const contacts = summary?.last30Days.contactClicks || 0;
    const pageViews = summary?.last30Days.pageViews || 0;

    if (!pageViews) return 0;

    return Number(((contacts / pageViews) * 100).toFixed(1));
  }, [summary]);

  const loadDashboard = async () => {
    setLoading(true);

    const [
      statsResponse,
      summaryResponse,
      chartsResponse,
      propertiesResponse,
      visitorsResponse,
      cookiesResponse,
    ] = await Promise.allSettled([
      getAdminDashboardStats(),
      getAdminReportSummary(),
      getAdminReportCharts(),
      getAdminProperties(),
      getRecentVisitorEvents(),
      getRecentCookieConsents(),
    ]);

    if (statsResponse.status === "fulfilled") {
      setStats(statsResponse.value);
    }

    if (summaryResponse.status === "fulfilled") {
      setSummary(summaryResponse.value);
    }

    if (chartsResponse.status === "fulfilled") {
      setCharts(chartsResponse.value);
    }

    if (propertiesResponse.status === "fulfilled") {
      setProperties(propertiesResponse.value);
    }

    if (visitorsResponse.status === "fulfilled") {
      setVisitorEvents(visitorsResponse.value);
    }

    if (cookiesResponse.status === "fulfilled") {
      setCookieConsents(cookiesResponse.value);
    }

    const failed = [
      statsResponse,
      summaryResponse,
      chartsResponse,
      propertiesResponse,
      visitorsResponse,
      cookiesResponse,
    ].some((item) => item.status === "rejected");

    if (failed) {
      toast.error("Some admin report data could not load.");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleApproveProperty = async (propertyId: string) => {
    setPropertyActionId(propertyId);

    try {
      const response = await approveAdminProperty(propertyId);

      if (!response.success) {
        toast.error(response.message || "Could not approve property.");
        return;
      }

      toast.success("Property approved and published.");
      await loadDashboard();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.title ||
          "Could not approve property."
      );
    } finally {
      setPropertyActionId(null);
    }
  };

  const handleRejectProperty = async (propertyId: string) => {
    const confirmed = window.confirm("Reject this property?");

    if (!confirmed) return;

    setPropertyActionId(propertyId);

    try {
      const response = await rejectAdminProperty(propertyId);

      if (!response.success) {
        toast.error(response.message || "Could not reject property.");
        return;
      }

      toast.success("Property rejected.");
      await loadDashboard();
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.title ||
          "Could not reject property."
      );
    } finally {
      setPropertyActionId(null);
    }
  };

  return (
    <DashboardLayout
      title="Admin Analytics"
      subtitle="Google Analytics style control center for properties, users, visitors, cookies and reports."
    >
      <div className="space-y-6">
        <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <div className="relative p-6 lg:p-7">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-100 blur-3xl" />
            <div className="absolute bottom-0 right-36 h-28 w-28 rounded-full bg-emerald-100 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  Live Admin Command Center
                </div>

                <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
                  Platform performance overview
                </h2>

                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                  Monitor traffic, property growth, seller activity, buyer
                  leads, cookie consent and visitor behavior from one clean
                  professional dashboard.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={loadDashboard}
                  disabled={loading}
                  className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Refreshing..." : "Refresh data"}
                </button>

                <Link
                  to="/admin/settings"
                  className="rounded-2xl bg-slate-950 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                >
                  Website Settings
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <AnalyticsCard
            title="Total Users"
            value={stats?.totalUsers ?? summary?.users.totalUsers ?? 0}
            trend="+12.5%"
            label="Registered accounts"
            tone="blue"
          />
          <AnalyticsCard
            title="Live Properties"
            value={
              stats?.liveProperties ??
              summary?.properties.liveProperties ??
              liveProperties.length
            }
            trend="+8.2%"
            label="Public listings"
            tone="emerald"
          />
          <AnalyticsCard
            title="Pending Review"
            value={
              stats?.pendingProperties ??
              summary?.properties.pendingProperties ??
              pendingProperties.length
            }
            trend="Action needed"
            label="Seller listings"
            tone="amber"
          />
          <AnalyticsCard
            title="Conversion Rate"
            value={`${conversionRate}%`}
            trend="30 days"
            label="Contact clicks / views"
            tone="rose"
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.55fr_0.45fr]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-950">
                  Traffic and activity
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Last 30 days platform events.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-semibold sm:flex">
                <Legend label="Users" />
                <Legend label="Properties" />
                <Legend label="Inquiries" />
                <Legend label="Visitors" />
              </div>
            </div>

            <div className="mt-5">
              <LineAnalyticsChart
                users={getSafeDailyItems(charts?.dailyUsers)}
                properties={getSafeDailyItems(charts?.dailyProperties)}
                inquiries={getSafeDailyItems(charts?.dailyInquiries)}
                visitors={getSafeDailyItems(charts?.dailyVisitorEvents)}
              />
            </div>
          </div>

          <div className="rounded-[28px] bg-slate-950 p-5 text-white shadow-sm">
            <p className="text-sm font-semibold text-slate-300">
              Today performance
            </p>

            <div className="mt-5 space-y-3">
              <TodayMetric
                label="New users"
                value={summary?.today.newUsers ?? 0}
              />
              <TodayMetric
                label="New properties"
                value={summary?.today.newProperties ?? 0}
              />
              <TodayMetric
                label="New inquiries"
                value={summary?.today.newInquiries ?? 0}
              />
              <TodayMetric
                label="Page views"
                value={summary?.today.pageViews ?? 0}
              />
              <TodayMetric
                label="Contact clicks"
                value={summary?.today.contactClicks ?? 0}
              />
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <DonutReportCard
            title="Property Status"
            total={summary?.properties.totalProperties || properties.length}
            items={[
              {
                label: "Live",
                value:
                  summary?.properties.liveProperties || liveProperties.length,
              },
              {
                label: "Pending",
                value:
                  summary?.properties.pendingProperties ||
                  pendingProperties.length,
              },
              {
                label: "Rejected",
                value: summary?.properties.rejectedProperties || 0,
              },
              {
                label: "Booked",
                value: summary?.properties.bookedProperties || 0,
              },
            ]}
          />

          <DonutReportCard
            title="Users"
            total={summary?.users.totalUsers || stats?.totalUsers || 0}
            items={[
              {
                label: "Buyers",
                value: summary?.users.buyers || stats?.totalBuyers || 0,
              },
              {
                label: "Sellers",
                value: summary?.users.sellers || stats?.totalSellers || 0,
              },
              {
                label: "Admins",
                value: summary?.users.admins || 0,
              },
              {
                label: "Blocked",
                value: summary?.users.blockedUsers || 0,
              },
            ]}
          />

          <DonutReportCard
            title="Visitor Events"
            total={totalVisitors}
            items={[
              {
                label: "Page views",
                value: summary?.visitors.pageViews || 0,
              },
              {
                label: "Property clicks",
                value: summary?.visitors.propertyClicks || 0,
              },
              {
                label: "Searches",
                value: summary?.visitors.searchEvents || 0,
              },
              {
                label: "Contact clicks",
                value: summary?.visitors.contactClicks || 0,
              },
            ]}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <AdvancedBarPanel
            title="Property Types"
            subtitle="Most used property categories"
            items={getSafeNameItems(charts?.propertyTypeCounts)}
          />

          <AdvancedBarPanel
            title="Top Cities"
            subtitle="Property distribution by city"
            items={getSafeNameItems(charts?.cityCounts)}
          />
        </section>

        <section className="rounded-[28px] border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex flex-wrap gap-2">
            <TabButton
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
            >
              Reports
            </TabButton>
            <TabButton
              active={activeTab === "properties"}
              onClick={() => setActiveTab("properties")}
            >
              Property Review
            </TabButton>
            <TabButton
              active={activeTab === "visitors"}
              onClick={() => setActiveTab("visitors")}
            >
              Visitor Logs
            </TabButton>
            <TabButton
              active={activeTab === "cookies"}
              onClick={() => setActiveTab("cookies")}
            >
              Cookie Consents
            </TabButton>
          </div>
        </section>

        {loading ? (
          <LoadingPanel />
        ) : activeTab === "overview" ? (
          <ReportsPanel
            today={summary?.today}
            last7Days={summary?.last7Days}
            last30Days={summary?.last30Days}
          />
        ) : activeTab === "properties" ? (
          <PropertyReviewPanel
            properties={properties.slice(0, 12)}
            propertyActionId={propertyActionId}
            onApprove={handleApproveProperty}
            onReject={handleRejectProperty}
          />
        ) : activeTab === "visitors" ? (
          <VisitorLogPanel events={visitorEvents.slice(0, 20)} />
        ) : (
          <CookieLogPanel consents={cookieConsents.slice(0, 20)} />
        )}
      </div>
    </DashboardLayout>
  );
}

function AnalyticsCard({
  title,
  value,
  trend,
  label,
  tone,
}: {
  title: string;
  value: number | string;
  trend: string;
  label: string;
  tone: "blue" | "emerald" | "amber" | "rose";
}) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
  }[tone];

  return (
    <div className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {typeof value === "number" ? formatNumber(value) : value}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${toneClass}`}
        >
          {trend}
        </span>
      </div>

      <p className="mt-4 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function Legend({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600">
      {label}
    </span>
  );
}

function LineAnalyticsChart({
  users,
  properties,
  inquiries,
  visitors,
}: {
  users: AdminDailyChartItem[];
  properties: AdminDailyChartItem[];
  inquiries: AdminDailyChartItem[];
  visitors: AdminDailyChartItem[];
}) {
  const labels = Array.from(
    new Set([
      ...users.map((item) => item.date),
      ...properties.map((item) => item.date),
      ...inquiries.map((item) => item.date),
      ...visitors.map((item) => item.date),
    ])
  ).slice(-30);

  const getValue = (items: AdminDailyChartItem[], date: string) =>
    items.find((item) => item.date === date)?.count || 0;

  const series = [
    {
      name: "Users",
      values: labels.map((date) => getValue(users, date)),
      stroke: "#2563eb",
      fill: "rgba(37,99,235,0.12)",
    },
    {
      name: "Properties",
      values: labels.map((date) => getValue(properties, date)),
      stroke: "#059669",
      fill: "rgba(5,150,105,0.12)",
    },
    {
      name: "Inquiries",
      values: labels.map((date) => getValue(inquiries, date)),
      stroke: "#e11d48",
      fill: "rgba(225,29,72,0.10)",
    },
    {
      name: "Visitors",
      values: labels.map((date) => getValue(visitors, date)),
      stroke: "#7c3aed",
      fill: "rgba(124,58,237,0.10)",
    },
  ];

  const maxValue = Math.max(...series.flatMap((item) => item.values), 1);
  const width = 920;
  const height = 320;
  const paddingX = 36;
  const paddingY = 28;
  const innerWidth = width - paddingX * 2;
  const innerHeight = height - paddingY * 2;

  const getX = (index: number) =>
    labels.length <= 1
      ? paddingX
      : paddingX + (index / (labels.length - 1)) * innerWidth;

  const getY = (value: number) =>
    paddingY + innerHeight - (value / maxValue) * innerHeight;

  const buildPath = (values: number[]) => {
    if (values.length === 0) return "";

    return values
      .map((value, index) => {
        const command = index === 0 ? "M" : "L";
        return `${command} ${getX(index)} ${getY(value)}`;
      })
      .join(" ");
  };

  const buildArea = (values: number[]) => {
    if (values.length === 0) return "";

    const line = buildPath(values);
    const lastX = getX(values.length - 1);
    const firstX = getX(0);
    const baseY = paddingY + innerHeight;

    return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
  };

  if (labels.length === 0) {
    return (
      <div className="flex h-[360px] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
        No analytics data yet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
      <div className="overflow-x-auto p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[360px] min-w-[760px] w-full"
          role="img"
        >
          {[0, 1, 2, 3, 4].map((line) => {
            const y = paddingY + (line / 4) * innerHeight;

            return (
              <line
                key={line}
                x1={paddingX}
                x2={width - paddingX}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 6"
              />
            );
          })}

          {series.map((item) => (
            <path
              key={`${item.name}-area`}
              d={buildArea(item.values)}
              fill={item.fill}
            />
          ))}

          {series.map((item) => (
            <path
              key={`${item.name}-line`}
              d={buildPath(item.values)}
              fill="none"
              stroke={item.stroke}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {series.map((item) =>
            item.values.map((value, index) => (
              <circle
                key={`${item.name}-${index}`}
                cx={getX(index)}
                cy={getY(value)}
                r="3.5"
                fill="white"
                stroke={item.stroke}
                strokeWidth="2"
              />
            ))
          )}
        </svg>
      </div>

      <div className="grid gap-3 border-t border-slate-200 bg-white p-4 md:grid-cols-4">
        {series.map((item) => (
          <div key={item.name} className="rounded-2xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-500">{item.name}</p>
            <p className="mt-1 text-xl font-semibold text-slate-950">
              {formatNumber(item.values.reduce((sum, value) => sum + value, 0))}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TodayMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
      <span className="text-sm text-slate-300">{label}</span>
      <span className="text-sm font-semibold text-white">
        {formatNumber(value)}
      </span>
    </div>
  );
}

function DonutReportCard({
  title,
  total,
  items,
}: {
  title: string;
  total: number;
  items: { label: string; value: number }[];
}) {
  const safeTotal = total || items.reduce((sum, item) => sum + item.value, 0);
  let current = 0;

  const circles = items.map((item, index) => {
    const percent = safeTotal ? (item.value / safeTotal) * 100 : 0;
    const strokeDasharray = `${percent} ${100 - percent}`;
    const strokeDashoffset = -current;

    current += percent;

    const colors = ["#020617", "#2563eb", "#059669", "#e11d48"];

    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
      color: colors[index % colors.length],
    };
  });

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
          <p className="mt-1 text-sm text-slate-500">Real-time distribution</p>
        </div>

        <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
          {formatNumber(safeTotal)}
        </p>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[150px_1fr]">
        <div className="relative flex h-[150px] w-[150px] items-center justify-center">
          <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90">
            <circle
              cx="21"
              cy="21"
              r="15.915"
              fill="transparent"
              stroke="#e2e8f0"
              strokeWidth="5"
            />

            {circles.map((item) => (
              <circle
                key={item.label}
                cx="21"
                cy="21"
                r="15.915"
                fill="transparent"
                stroke={item.color}
                strokeWidth="5"
                strokeDasharray={item.strokeDasharray}
                strokeDashoffset={item.strokeDashoffset}
              />
            ))}
          </svg>

          <div className="absolute text-center">
            <p className="text-2xl font-semibold text-slate-950">
              {formatNumber(safeTotal)}
            </p>
            <p className="text-xs text-slate-500">Total</p>
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-600">{item.label}</span>
                <span className="font-semibold text-slate-950">
                  {formatNumber(item.value)}
                </span>
              </div>

              <div className="mt-2 h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-slate-950"
                  style={{ width: `${getPercent(item.value, safeTotal)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdvancedBarPanel({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: AdminNameCountChartItem[];
}) {
  const max = Math.max(...items.map((item) => item.count), 0);

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>

      <div className="mt-5 space-y-4">
        {items.length === 0 ? (
          <div className="flex h-32 items-center justify-center rounded-2xl bg-slate-50 text-sm text-slate-500">
            No data yet.
          </div>
        ) : (
          items.slice(0, 8).map((item) => (
            <div key={`${title}-${item.name}`}>
              <div className="flex items-center justify-between text-sm">
                <span className="capitalize text-slate-600">
                  {item.name || "Unknown"}
                </span>
                <span className="font-semibold text-slate-950">
                  {formatNumber(item.count)}
                </span>
              </div>

              <div className="mt-2 h-3 rounded-full bg-slate-100">
                <div
                  className="h-3 rounded-full bg-slate-950"
                  style={{
                    width: `${max ? Math.max((item.count / max) * 100, 4) : 0}%`,
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-2xl px-4 py-3 text-sm font-semibold transition",
        active
          ? "bg-slate-950 text-white shadow-sm"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-950",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function LoadingPanel() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="h-40 animate-pulse rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
        />
      ))}
    </div>
  );
}

function ReportsPanel({
  today,
  last7Days,
  last30Days,
}: {
  today?: AdminReportPeriod;
  last7Days?: AdminReportPeriod;
  last30Days?: AdminReportPeriod;
}) {
  return (
    <section className="grid gap-6 xl:grid-cols-3">
      <PeriodCard title="Today" period={today} />
      <PeriodCard title="Last 7 Days" period={last7Days} />
      <PeriodCard title="Last 30 Days" period={last30Days} />
    </section>
  );
}

function PeriodCard({
  title,
  period,
}: {
  title: string;
  period?: AdminReportPeriod;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-slate-950">{title}</h3>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <SmallData label="Users" value={period?.newUsers ?? 0} />
        <SmallData label="Properties" value={period?.newProperties ?? 0} />
        <SmallData label="Inquiries" value={period?.newInquiries ?? 0} />
        <SmallData label="Views" value={period?.pageViews ?? 0} />
        <SmallData label="Searches" value={period?.searchEvents ?? 0} />
        <SmallData label="Contacts" value={period?.contactClicks ?? 0} />
      </div>
    </div>
  );
}

function SmallData({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-slate-950">
        {formatNumber(value)}
      </p>
    </div>
  );
}

function PropertyReviewPanel({
  properties,
  propertyActionId,
  onApprove,
  onReject,
}: {
  properties: AdminPropertyItem[];
  propertyActionId: string | null;
  onApprove: (propertyId: string) => void;
  onReject: (propertyId: string) => void;
}) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-950">
            Seller Created Properties
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Review, approve and reject seller submitted properties.
          </p>
        </div>

        <Link
          to="/admin/properties"
          className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          View all
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <TableHead>Property</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead align="right">Actions</TableHead>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white">
            {properties.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                  No properties found.
                </td>
              </tr>
            ) : (
              properties.map((property) => (
                <tr key={property.propertyId} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-950">
                      {property.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {property.muhalla}, {property.city} ·{" "}
                      {property.areaValue} {property.areaUnit}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {property.sellerName || "Seller"}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge>
                      {formatListingType(property.listingType)} ·{" "}
                      {property.propertyType}
                    </StatusBadge>
                  </td>

                  <td className="px-5 py-4 font-semibold text-slate-950">
                    {formatPrice(property.price, property.hidePrice)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <StatusBadge>{property.approvalStatus}</StatusBadge>
                      <StatusBadge>{property.liveStatus}</StatusBadge>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {formatDateTime(property.createdAt)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={propertyActionId === property.propertyId}
                        onClick={() => onApprove(property.propertyId)}
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        Approve
                      </button>

                      <button
                        type="button"
                        disabled={propertyActionId === property.propertyId}
                        onClick={() => onReject(property.propertyId)}
                        className="rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        Reject
                      </button>

                      <Link
                        to={`/properties/${property.propertyId}`}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function VisitorLogPanel({ events }: { events: VisitorEventItem[] }) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h3 className="text-lg font-semibold text-slate-950">
          Visitor Activity Logs
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Page views, searches, property clicks and contact actions.
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {events.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No visitor events yet.
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event.eventId || `${event.visitorId}-${event.createdAt}`}
              className="grid gap-3 p-5 xl:grid-cols-[180px_1fr_240px]"
            >
              <div>
                <StatusBadge>{formatEventType(event.eventType)}</StatusBadge>
                <p className="mt-2 text-xs text-slate-500">
                  {formatDateTime(event.createdAt)}
                </p>
              </div>

              <div>
                <p className="break-all text-sm font-semibold text-slate-950">
                  {event.pageUrl || "No page URL"}
                </p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  Visitor: {event.visitorId}
                </p>
                {event.propertyId ? (
                  <p className="mt-1 break-all text-xs text-slate-500">
                    Property: {event.propertyId}
                  </p>
                ) : null}
              </div>

              <div className="text-xs leading-5 text-slate-500">
                <p>IP: {event.ipAddress || "—"}</p>
                <p className="break-words">
                  Device: {parseDeviceInfo(event.deviceInfo)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function CookieLogPanel({ consents }: { consents: CookieConsentItem[] }) {
  return (
    <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h3 className="text-lg font-semibold text-slate-950">
          Cookie Consent Logs
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Consent choices with visitor, IP and device data.
        </p>
      </div>

      <div className="divide-y divide-slate-100">
        {consents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No cookie consent records yet.
          </div>
        ) : (
          consents.map((consent) => (
            <div
              key={consent.consentId || `${consent.visitorId}-${consent.consentedAt}`}
              className="grid gap-3 p-5 xl:grid-cols-[1fr_280px_240px]"
            >
              <div>
                <p className="break-all text-sm font-semibold text-slate-950">
                  Visitor: {consent.visitorId}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDateTime(consent.consentedAt)}
                </p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  User: {consent.userId || "Guest"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <StatusBadge>Necessary: Yes</StatusBadge>
                <StatusBadge>
                  Analytics: {consent.analyticsAllowed ? "Yes" : "No"}
                </StatusBadge>
                <StatusBadge>
                  Location: {consent.locationAllowed ? "Yes" : "No"}
                </StatusBadge>
              </div>

              <div className="text-xs leading-5 text-slate-500">
                <p>IP: {consent.ipAddress || "—"}</p>
                <p className="break-words">
                  Device: {parseDeviceInfo(consent.deviceInfo)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={[
        "px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500",
        align === "right" ? "text-right" : "text-left",
      ].join(" ")}
    >
      {children}
    </th>
  );
}

function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">
      {children}
    </span>
  );
}