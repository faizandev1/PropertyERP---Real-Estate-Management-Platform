import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  getSellerDashboardStats,
  type SellerDashboardStats,
} from "../../api/sellerApi";

function formatPrice(price?: number, hidePrice?: boolean) {
  if (hidePrice || !price) return "Price hidden";
  return `PKR ${price.toLocaleString()}`;
}

function formatDate(dateValue?: string) {
  if (!dateValue) return "-";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getPercent(value: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}

export default function SellerDashboardPage() {
  const [stats, setStats] = useState<SellerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await getSellerDashboardStats();
        setStats(data);
      } catch (error) {
        console.log("Seller dashboard stats error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  if (loading) {
    return (
      <DashboardLayout
        title="Seller Dashboard"
        subtitle="Overview of your properties and buyer inquiries."
      >
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200"
              />
            ))}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <div className="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
            <div className="h-72 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const totalProperties = stats?.totalProperties ?? 0;
  const totalInquiries = stats?.totalInquiries ?? 0;

  return (
    <DashboardLayout
      title="Seller Dashboard"
      subtitle="Overview of your properties and buyer inquiries."
    >
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Seller workspace
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                Property overview
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Track property approvals, live listings and buyer inquiries.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/seller/properties/create"
                className="rounded-xl bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800"
              >
                Create property
              </Link>

              <Link
                to="/seller/properties"
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
              >
                Manage properties
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total properties"
            value={totalProperties}
            helper="All submitted listings"
          />

          <KpiCard
            label="Live properties"
            value={stats?.liveProperties ?? 0}
            helper="Visible on public website"
          />

          <KpiCard
            label="Pending review"
            value={stats?.pendingProperties ?? 0}
            helper="Waiting admin approval"
          />

          <KpiCard
            label="New inquiries"
            value={stats?.newInquiries ?? 0}
            helper="Need follow-up"
          />
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <StatusPanel title="Property status">
            <StatusRow
              label="Approved"
              value={stats?.approvedProperties ?? 0}
              total={totalProperties}
            />
            <StatusRow
              label="Pending"
              value={stats?.pendingProperties ?? 0}
              total={totalProperties}
            />
            <StatusRow
              label="Live"
              value={stats?.liveProperties ?? 0}
              total={totalProperties}
            />
            <StatusRow
              label="Booked"
              value={stats?.bookedProperties ?? 0}
              total={totalProperties}
            />
            <StatusRow
              label="Rejected"
              value={stats?.rejectedProperties ?? 0}
              total={totalProperties}
            />
          </StatusPanel>

          <StatusPanel title="Inquiry status">
            <StatusRow
              label="New"
              value={stats?.newInquiries ?? 0}
              total={totalInquiries}
            />
            <StatusRow
              label="Contacted"
              value={stats?.contactedInquiries ?? 0}
              total={totalInquiries}
            />
            <StatusRow
              label="Closed"
              value={stats?.closedInquiries ?? 0}
              total={totalInquiries}
            />
          </StatusPanel>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <PanelHeader
              title="Latest properties"
              subtitle="Recently added listings."
              actionText="View all"
              actionTo="/seller/properties"
            />

            {(stats?.latestProperties ?? []).length === 0 ? (
              <EmptyState
                title="No properties yet"
                text="Create your first property listing."
                actionText="Create property"
                actionTo="/seller/properties/create"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Property</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Price</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {stats?.latestProperties?.slice(0, 6).map((property) => (
                      <tr
                        key={property.propertyId}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <Link
                            to={`/seller/properties/edit/${property.propertyId}`}
                            className="block"
                          >
                            <p className="max-w-[320px] truncate font-semibold text-slate-950">
                              {property.title}
                            </p>
                            <p className="mt-1 max-w-[320px] truncate text-xs text-slate-500">
                              {property.muhalla}, {property.city} •{" "}
                              {property.areaValue} {property.areaUnit}
                            </p>
                          </Link>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge>{property.approvalStatus || "draft"}</Badge>
                            <Badge>{property.liveStatus || "inactive"}</Badge>
                          </div>
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-950">
                          {formatPrice(property.price, property.hidePrice)}
                        </td>

                        <td className="px-5 py-4 text-slate-500">
                          {formatDate(property.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <PanelHeader
              title="Latest inquiries"
              subtitle="Recent buyer messages."
              actionText="View all"
              actionTo="/seller/inquiries"
            />

            {(stats?.latestInquiries ?? []).length === 0 ? (
              <EmptyState
                title="No inquiries yet"
                text="Buyer inquiries will appear here."
              />
            ) : (
              <div className="divide-y divide-slate-100">
                {stats?.latestInquiries?.slice(0, 6).map((inquiry) => (
                  <div key={inquiry.inquiryId || inquiry.propertyId} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-950">
                          {inquiry.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {inquiry.propertyTitle}
                        </p>
                      </div>

                      <Badge>{inquiry.status}</Badge>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                      {inquiry.inquiryMessage || "No message provided."}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span>{inquiry.phoneNumber}</span>
                      <span>{formatDate(inquiry.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

function KpiCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
      <p className="mt-2 text-sm leading-5 text-slate-500">{helper}</p>
    </div>
  );
}

function StatusPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-slate-950">{title}</h3>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function StatusRow({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percent = getPercent(value, total);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-semibold text-slate-950">
          {value} / {total}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-slate-950"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function PanelHeader({
  title,
  subtitle,
  actionText,
  actionTo,
}: {
  title: string;
  subtitle: string;
  actionText: string;
  actionTo: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
      <div>
        <h3 className="text-base font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>

      <Link
        to={actionTo}
        className="shrink-0 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
      >
        {actionText}
      </Link>
    </div>
  );
}

function EmptyState({
  title,
  text,
  actionText,
  actionTo,
}: {
  title: string;
  text: string;
  actionText?: string;
  actionTo?: string;
}) {
  return (
    <div className="p-8 text-center">
      <h4 className="text-sm font-semibold text-slate-950">{title}</h4>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {text}
      </p>

      {actionText && actionTo ? (
        <Link
          to={actionTo}
          className="mt-5 inline-flex rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          {actionText}
        </Link>
      ) : null}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-700">
      {children}
    </span>
  );
}