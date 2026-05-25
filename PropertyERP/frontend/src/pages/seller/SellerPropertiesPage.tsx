import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  deleteSellerProperty,
  getMySellerProperties,
  toggleSellerPropertyBooked,
  type PropertyItem,
} from "../../api/sellerPropertyApi";

const API_BASE_URL = "https://localhost:7100";

function getMediaUrl(fileUrl?: string) {
  if (!fileUrl) return "";
  if (fileUrl.startsWith("http")) return fileUrl;
  return `${API_BASE_URL}${fileUrl}`;
}

function formatPrice(price?: number, hidePrice?: boolean) {
  if (hidePrice || !price) return "Price hidden";
  return `PKR ${Number(price).toLocaleString()}`;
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

type StatusFilter = "all" | "pending" | "approved" | "rejected" | "live" | "booked";

export default function SellerPropertiesPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const loadProperties = async () => {
    setLoading(true);

    try {
      const response = await getMySellerProperties();

      if (response.success) {
        setProperties(response.items);
      } else {
        toast.error(response.message || "Could not load your properties.");
      }
    } catch (error) {
      console.log("Seller properties error:", error);
      toast.error("Could not load your properties.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const filteredProperties = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesSearch =
        !searchText ||
        property.title?.toLowerCase().includes(searchText) ||
        property.city?.toLowerCase().includes(searchText) ||
        property.muhalla?.toLowerCase().includes(searchText) ||
        property.propertyType?.toLowerCase().includes(searchText);

      const approvalStatus = property.approvalStatus?.toLowerCase();
      const liveStatus = property.liveStatus?.toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        approvalStatus === statusFilter ||
        liveStatus === statusFilter ||
        (statusFilter === "booked" && property.isBooked);

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, statusFilter]);

  const handleDelete = async (propertyId: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    setDeletingId(propertyId);

    try {
      const response = await deleteSellerProperty(propertyId);

      if (response.success) {
        toast.success("Property deleted successfully.");
        await loadProperties();
      } else {
        toast.error(response.message || "Could not delete property.");
      }
    } catch (error) {
      console.log("Delete property error:", error);
      toast.error("Could not delete property.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleBooked = async (property: PropertyItem) => {
    setBookingId(property.propertyId);

    try {
      const response = await toggleSellerPropertyBooked(
        property.propertyId,
        !property.isBooked
      );

      if (response.success) {
        toast.success(
          !property.isBooked
            ? "Property marked as booked."
            : "Property marked as available."
        );
        await loadProperties();
      } else {
        toast.error(response.message || "Could not update booking status.");
      }
    } catch (error) {
      console.log("Toggle booked error:", error);
      toast.error("Could not update booking status.");
    } finally {
      setBookingId(null);
    }
  };

  const total = properties.length;
  const pending = properties.filter(
    (item) => item.approvalStatus?.toLowerCase() === "pending"
  ).length;
  const approved = properties.filter(
    (item) => item.approvalStatus?.toLowerCase() === "approved"
  ).length;
  const live = properties.filter(
    (item) => item.liveStatus?.toLowerCase() === "live"
  ).length;
  const booked = properties.filter((item) => item.isBooked).length;

  return (
    <DashboardLayout
      title="My Properties"
      subtitle="Manage your property listings, images and availability."
    >
      <div className="space-y-5">
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Metric label="Total" value={total} />
          <Metric label="Pending" value={pending} />
          <Metric label="Approved" value={approved} />
          <Metric label="Live" value={live} />
          <Metric label="Booked" value={booked} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                Property listings
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProperties.length} of {properties.length} properties shown
              </p>
            </div>

            <Link
              to="/seller/properties/create"
              className="rounded-xl bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add property
            </Link>
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-5 lg:grid-cols-[1fr_220px]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-950"
              placeholder="Search by title, city, muhalla or type"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-slate-950"
            >
              <option value="all">All status</option>
              <option value="pending">Pending approval</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="live">Live</option>
              <option value="booked">Booked</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <EmptyState
              hasProperties={properties.length > 0}
              onClear={() => {
                setSearch("");
                setStatusFilter("all");
              }}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredProperties.map((property) => (
                <PropertyRow
                  key={property.propertyId}
                  property={property}
                  deletingId={deletingId}
                  bookingId={bookingId}
                  onDelete={handleDelete}
                  onToggleBooked={handleToggleBooked}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}

function PropertyRow({
  property,
  deletingId,
  bookingId,
  onDelete,
  onToggleBooked,
}: {
  property: PropertyItem;
  deletingId: string | null;
  bookingId: string | null;
  onDelete: (propertyId: string) => void;
  onToggleBooked: (property: PropertyItem) => void;
}) {
  const primaryMedia =
    property.media?.find((item) => item.isPrimary) || property.media?.[0];

  const imageUrl = getMediaUrl(primaryMedia?.fileUrl);

  return (
    <article className="p-5 transition hover:bg-slate-50">
      <div className="grid gap-4 lg:grid-cols-[104px_minmax(0,1fr)_auto] lg:items-center">
        <div className="h-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:h-20 lg:w-24">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={property.title}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <BuildingIcon />
            </div>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-slate-950">
              {property.title}
            </h3>

            <Badge status={property.approvalStatus} type="approval" />
            <Badge status={property.liveStatus} type="live" />

            {property.isBooked && (
              <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
                Booked
              </span>
            )}
          </div>

          <p className="mt-1 truncate text-sm text-slate-500">
            {property.muhalla}, {property.city}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
            <span className="capitalize">{property.listingType}</span>
            <span className="capitalize">{property.propertyType}</span>
            <span>
              {property.areaValue} {property.areaUnit}
            </span>
            <span className="font-medium text-slate-950">
              {formatPrice(property.price, property.hidePrice)}
            </span>
            <span>{formatDate(property.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => onToggleBooked(property)}
            disabled={bookingId === property.propertyId}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bookingId === property.propertyId
              ? "Saving..."
              : property.isBooked
              ? "Mark available"
              : "Mark booked"}
          </button>

          <Link
            to={`/seller/properties/media/${property.propertyId}`}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
          >
            Images
          </Link>

          <Link
            to={`/seller/properties/edit/${property.propertyId}`}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={() => onDelete(property.propertyId)}
            disabled={deletingId === property.propertyId}
            className="rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deletingId === property.propertyId ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
        {value}
      </p>
    </div>
  );
}

function Badge({
  status,
  type,
}: {
  status?: string;
  type: "approval" | "live";
}) {
  const normalized = status?.toLowerCase() || "";

  if (type === "approval") {
    if (normalized === "approved") {
      return (
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          Approved
        </span>
      );
    }

    if (normalized === "rejected") {
      return (
        <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
          Rejected
        </span>
      );
    }

    return (
      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
        Pending
      </span>
    );
  }

  if (normalized === "live") {
    return (
      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
        Live
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
      {status || "Inactive"}
    </span>
  );
}

function EmptyState({
  hasProperties,
  onClear,
}: {
  hasProperties: boolean;
  onClear: () => void;
}) {
  return (
    <div className="p-10 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <BuildingIcon />
      </div>

      <h3 className="mt-4 text-base font-semibold text-slate-950">
        {hasProperties ? "No matching properties" : "No properties found"}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {hasProperties
          ? "Change your search or status filter to see more properties."
          : "Create your first property listing to start receiving buyer inquiries."}
      </p>

      {hasProperties ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/seller/properties/create"
          className="mt-5 inline-flex rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Add property
        </Link>
      )}
    </div>
  );
}

function BuildingIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9 21v-5h3v5M8 7h1M12 7h1M8 11h1M12 11h1M17 9h1a2 2 0 0 1 2 2v10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}