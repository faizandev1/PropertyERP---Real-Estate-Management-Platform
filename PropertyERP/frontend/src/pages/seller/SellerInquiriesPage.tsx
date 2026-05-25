import { useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  getApiErrorMessage,
  getSellerInquiries,
  updateSellerInquiryStatus,
  type SellerInquiryItem,
} from "../../api/sellerInquiryApi";

const inquiryStatuses = ["new", "contacted", "closed"];

export default function SellerInquiriesPage() {
  const [inquiries, setInquiries] = useState<SellerInquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadInquiries = async () => {
    setLoading(true);

    try {
      const response = await getSellerInquiries();

      if (response.success) {
        setInquiries(response.items);
      } else {
        toast.error(response.message || "Could not load inquiries.");
      }
    } catch (error) {
      console.log("Seller inquiries error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleStatusChange = async (inquiryId: string, status: string) => {
    setUpdatingId(inquiryId);

    try {
      const response = await updateSellerInquiryStatus(inquiryId, status);

      if (response.success) {
        toast.success(response.message || "Inquiry status updated.");
        await loadInquiries();
      } else {
        toast.error(response.message || "Could not update inquiry status.");
      }
    } catch (error) {
      console.log("Update inquiry status error:", error);
      toast.error(getApiErrorMessage(error).slice(0, 220));
    } finally {
      setUpdatingId(null);
    }
  };

  const newCount = inquiries.filter(
    (item) => item.status?.toLowerCase() === "new"
  ).length;

  const contactedCount = inquiries.filter(
    (item) => item.status?.toLowerCase() === "contacted"
  ).length;

  const closedCount = inquiries.filter(
    (item) => item.status?.toLowerCase() === "closed"
  ).length;

  return (
    <DashboardLayout
      title="Seller Inquiries"
      subtitle="Manage buyer leads and follow-up status for your properties."
    >
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-4">
          <SummaryCard
            label="Total Inquiries"
            value={inquiries.length}
            icon={<MailIcon />}
          />

          <SummaryCard label="New" value={newCount} icon={<ClockIcon />} />

          <SummaryCard
            label="Contacted"
            value={contactedCount}
            icon={<PhoneIcon />}
          />

          <SummaryCard label="Closed" value={closedCount} icon={<CheckIcon />} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-950">
              Buyer Leads
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Inquiries received from buyers on your property listings.
            </p>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          ) : inquiries.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <MailIcon />
              </div>

              <h3 className="mt-4 text-base font-semibold text-slate-950">
                No inquiries found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Buyer inquiries will appear here when someone contacts you.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {inquiries.map((inquiry) => (
                <InquiryRow
                  key={inquiry.inquiryId}
                  inquiry={inquiry}
                  updatingId={updatingId}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

function InquiryRow({
  inquiry,
  updatingId,
  onStatusChange,
}: {
  inquiry: SellerInquiryItem;
  updatingId: string | null;
  onStatusChange: (inquiryId: string, status: string) => void;
}) {
  const message = inquiry.inquiryMessage || inquiry.message || "No message.";
  const propertyTitle = inquiry.propertyTitle || inquiry.title || "Property";

  return (
    <div className="px-6 py-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <UserIcon />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-950">
                {inquiry.name}
              </h3>

              <StatusBadge status={inquiry.status} />
            </div>

            <p className="mt-1 text-sm font-medium text-slate-700">
              {propertyTitle}
            </p>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
              {message}
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium">
                Phone: {inquiry.phoneNumber}
              </span>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium">
                {new Date(inquiry.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="min-w-[210px]">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Update Status
            </span>

            <select
              value={inquiry.status?.toLowerCase() || "new"}
              disabled={updatingId === inquiry.inquiryId}
              onChange={(event) =>
                onStatusChange(inquiry.inquiryId, event.target.value)
              }
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm capitalize text-slate-950 outline-none focus:border-slate-400 disabled:bg-slate-100"
            >
              {inquiryStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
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

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase();

  if (normalized === "closed") {
    return (
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
        Closed
      </span>
    );
  }

  if (normalized === "contacted") {
    return (
      <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
        Contacted
      </span>
    );
  }

  return (
    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      New
    </span>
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

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z"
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

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}