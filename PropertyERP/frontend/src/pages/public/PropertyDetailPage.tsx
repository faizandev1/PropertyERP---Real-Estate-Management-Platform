import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getLivePropertyDetail,
  type PropertyDetailResponse,
} from "../../api/propertyApi";
import { createPropertyInquiry } from "../../api/inquiryApi";
import PropertyMap, { type PropertyMapPoint } from "../../components/PropertyMap";
import { getUser, isLoggedIn } from "../../utils/authStorage";

const API_BASE_URL = "https://localhost:7100";

function getMediaUrl(fileUrl?: string) {
  if (!fileUrl) return "";
  if (fileUrl.startsWith("http")) return fileUrl;
  return `${API_BASE_URL}${fileUrl}`;
}

function formatPrice(price?: number, hidePrice?: boolean) {
  if (hidePrice || !price) return "Price on request";
  return `PKR ${price.toLocaleString()}`;
}

function formatListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "Sale";
  if (cleanValue === "sale") return "Sale";
  if (cleanValue === "rent") return "Rent";

  return cleanValue || "Sale";
}

function normalizeWhatsappNumber(phone?: string) {
  if (!phone) return "";

  let clean = phone.replace(/[^\d+]/g, "");

  if (clean.startsWith("00")) clean = `+${clean.slice(2)}`;
  if (clean.startsWith("0")) clean = `+92${clean.slice(1)}`;
  if (!clean.startsWith("+")) clean = `+${clean}`;

  return clean.replace("+", "");
}

function hasValidMapLocation(property?: PropertyDetailResponse | null) {
  if (!property) return false;
  if (property.latitude === null || property.latitude === undefined) return false;
  if (property.longitude === null || property.longitude === undefined) return false;

  const latitude = Number(property.latitude);
  const longitude = Number(property.longitude);

  if (Number.isNaN(latitude)) return false;
  if (Number.isNaN(longitude)) return false;

  return true;
}

export default function PropertyDetailPage() {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  const [property, setProperty] = useState<PropertyDetailResponse | null>(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.fullName || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || "");
  const [message, setMessage] = useState("I am interested in this property.");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const loadProperty = async () => {
      if (!propertyId) {
        setLoading(false);
        return;
      }

      try {
        const response = await getLivePropertyDetail(propertyId);

        if (!response.success) {
          toast.error(response.message || "Property not found.");
          return;
        }

        setProperty(response);

        const primaryImage =
          response.media?.find((item) => item.isPrimary)?.fileUrl ||
          response.media?.[0]?.fileUrl ||
          "";

        setActiveImage(getMediaUrl(primaryImage));
      } catch (error) {
        console.log("Property detail error:", error);
        toast.error("Could not load property.");
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [propertyId]);

  const images = useMemo(() => {
    return property?.media?.map((item) => getMediaUrl(item.fileUrl)) || [];
  }, [property]);

  const featureItems = useMemo(() => {
    if (!property) return [];

    return [
      {
        label: "Bedrooms",
        value: Number(property.bedrooms || 0),
        icon: <BedIcon />,
      },
      {
        label: "Washrooms",
        value: Number(property.washrooms || 0),
        icon: <BathIcon />,
      },
      {
        label: "Kitchens",
        value: Number(property.kitchens || 0),
        icon: <KitchenIcon />,
      },
      {
        label: "Lounges",
        value: Number(property.lounges || 0),
        icon: <LoungeIcon />,
      },
      {
        label: "Garages",
        value: Number(property.garages || 0),
        icon: <GarageIcon />,
      },
      {
        label: "Floors",
        value: Number(property.floors || 0),
        icon: <FloorIcon />,
      },
    ].filter((item) => item.value > 0);
  }, [property]);

  const mapPoints = useMemo<PropertyMapPoint[]>(() => {
    if (!property || !hasValidMapLocation(property)) return [];

    return [
      {
        id: property.propertyId,
        title: property.title,
        city: property.city,
        muhalla: property.muhalla,
        addressText: property.addressText || "",
        priceText: formatPrice(property.price, property.hidePrice),
        areaText: `${property.areaValue} ${property.areaUnit}`,
        propertyType: property.propertyType,
        listingType: property.listingType,
        latitude: property.latitude,
        longitude: property.longitude,
      },
    ];
  }, [property]);

  const goLoginAndReturn = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    toast.error("Please login first.");
    navigate(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
  };

  const handleWhatsapp = () => {
    if (!isLoggedIn()) {
      goLoginAndReturn();
      return;
    }

    if (!property?.whatsappNumber) {
      toast.error("WhatsApp number is not available.");
      return;
    }

    const number = normalizeWhatsappNumber(property.whatsappNumber);
    const text = encodeURIComponent(
      `Hello, I am interested in this property: ${property.title}`
    );

    window.open(`https://wa.me/${number}?text=${text}`, "_blank");
  };

  const handleCall = () => {
    if (!isLoggedIn()) {
      goLoginAndReturn();
      return;
    }

    if (!property?.phoneNumber) {
      toast.error("Phone number is not available.");
      return;
    }

    window.location.href = `tel:${property.phoneNumber}`;
  };

  const handleInquirySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!property) return;

    if (!isLoggedIn()) {
      goLoginAndReturn();
      return;
    }

    if (user?.accountType !== "buyer") {
      toast.error("Only buyer accounts can send inquiries.");
      return;
    }

    if (!name.trim() || !phoneNumber.trim()) {
      toast.error("Name and phone number are required.");
      return;
    }

    setSending(true);

    try {
      const response = await createPropertyInquiry({
        propertyId: property.propertyId,
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        message: message.trim(),
      });

      if (!response.success) {
        toast.error(response.message || "Could not send inquiry.");
        return;
      }

      toast.success("Inquiry submitted.");
    } catch (err: any) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.title ||
        err?.message ||
        "Could not send inquiry.";

      toast.error(apiMessage);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f4f4]">
        <PublicHeader />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-[520px] animate-pulse rounded-sm bg-white ring-1 ring-gray-200" />
        </main>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#f4f4f4]">
        <PublicHeader />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="bg-white p-10 ring-1 ring-gray-200">
            <h1 className="text-2xl font-semibold text-gray-950">
              Property not found
            </h1>
            <Link
              to="/"
              className="mt-6 inline-flex bg-gray-950 px-5 py-3 text-sm font-semibold text-white"
            >
              Back to properties
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isUserLoggedIn = isLoggedIn();
  const statusText = property.isBooked ? "Booked" : "Available";
  const listingText = formatListingType(property.listingType);

  return (
    <div className="min-h-screen bg-[#f4f4f4] text-gray-950">
      <PublicHeader />

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="mb-5 inline-flex text-sm font-medium text-gray-600 hover:text-gray-950"
        >
          ← Back to properties
        </Link>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="overflow-hidden bg-white ring-1 ring-gray-200">
              <div className="relative bg-gray-100">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={property.title}
                    className="h-[300px] w-full object-cover sm:h-[460px] lg:h-[560px]"
                  />
                ) : (
                  <div className="flex h-[300px] items-center justify-center text-sm text-gray-500 sm:h-[460px] lg:h-[560px]">
                    No image available
                  </div>
                )}

                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-sm">
                    For {listingText}
                  </span>
                  <span className="bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 shadow-sm">
                    {statusText}
                  </span>
                </div>
              </div>

              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto border-t border-gray-200 p-3">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      className={[
                        "h-20 w-28 shrink-0 overflow-hidden border bg-gray-100",
                        activeImage === image
                          ? "border-gray-950"
                          : "border-gray-200",
                      ].join(" ")}
                    >
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 bg-white p-5 ring-1 ring-gray-200 sm:p-7">
              <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {property.muhalla}, {property.city}
                  </p>

                  <h1 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-gray-950 sm:text-4xl">
                    {property.title}
                  </h1>
                </div>

                <div className="lg:text-right">
                  <p className="text-sm font-medium text-gray-500">Price</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-950">
                    {formatPrice(property.price, property.hidePrice)}
                  </p>
                </div>
              </div>

              <div className="mt-7 grid border border-gray-200 sm:grid-cols-2 lg:grid-cols-4">
                <InfoBox label="Purpose" value={`For ${listingText}`} />
                <InfoBox label="Type" value={property.propertyType || "-"} />
                <InfoBox
                  label="Area"
                  value={`${property.areaValue} ${property.areaUnit}`}
                />
                <InfoBox label="Status" value={statusText} />
              </div>

              {featureItems.length > 0 ? (
                <div className="mt-7 border-t border-gray-200 pt-7">
                  <h2 className="text-lg font-semibold text-gray-950">
                    Rooms and facilities
                  </h2>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {featureItems.map((item) => (
                      <FeatureBox
                        key={item.label}
                        label={item.label}
                        value={item.value}
                        icon={item.icon}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-7 border-t border-gray-200 pt-7">
                <h2 className="text-lg font-semibold text-gray-950">
                  Description
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                  {property.description || "No description provided."}
                </p>
              </div>

              {property.addressText ? (
                <div className="mt-7 border-t border-gray-200 pt-7">
                  <h2 className="text-lg font-semibold text-gray-950">
                    Address
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-gray-600">
                    {property.addressText}
                  </p>
                </div>
              ) : null}

              <div className="mt-7 border-t border-gray-200 pt-7">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-950">
                      Property location
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      View this property location on satellite map.
                    </p>
                  </div>

                  <span className="text-sm font-medium text-gray-500">
                    {property.muhalla}, {property.city}
                  </span>
                </div>

                <div className="mt-4 overflow-hidden rounded-2xl border border-gray-200 bg-white">
                  <PropertyMap
                    points={mapPoints}
                    height="420px"
                    zoom={16}
                    selectedPointId={property.propertyId}
                    satellite
                    emptyText="Map location is not available for this property."
                  />
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white p-5 ring-1 ring-gray-200">
              <h2 className="text-lg font-semibold text-gray-950">
                Contact seller
              </h2>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleWhatsapp}
                  className={[
                    "border px-4 py-3 text-sm font-semibold transition",
                    isUserLoggedIn
                      ? "border-green-700 bg-green-700 text-white hover:bg-green-800"
                      : "border-gray-300 bg-gray-50 text-gray-600 hover:border-gray-950 hover:bg-white hover:text-gray-950",
                  ].join(" ")}
                >
                  WhatsApp
                </button>

                <button
                  type="button"
                  onClick={handleCall}
                  className={[
                    "border px-4 py-3 text-sm font-semibold transition",
                    isUserLoggedIn
                      ? "border-gray-950 bg-gray-950 text-white hover:bg-gray-800"
                      : "border-gray-300 bg-gray-50 text-gray-600 hover:border-gray-950 hover:bg-white hover:text-gray-950",
                  ].join(" ")}
                >
                  Call
                </button>
              </div>
            </div>

            <div className="bg-white p-5 ring-1 ring-gray-200">
              <h2 className="text-lg font-semibold text-gray-950">
                Send inquiry
              </h2>

              <form onSubmit={handleInquirySubmit} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-950"
                    placeholder="Your name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Phone number
                  </label>
                  <input
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-950"
                    placeholder="03001234567"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={4}
                    className="w-full resize-none border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-950"
                    placeholder="Write message"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className={[
                    "w-full border px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                    isUserLoggedIn
                      ? "border-gray-950 bg-gray-950 text-white hover:bg-gray-800"
                      : "border-gray-300 bg-gray-50 text-gray-600 hover:border-gray-950 hover:bg-white hover:text-gray-950",
                  ].join(" ")}
                >
                  {sending ? "Sending..." : "Submit inquiry"}
                </button>
              </form>
            </div>

            <div className="bg-white p-5 ring-1 ring-gray-200">
              <h2 className="text-lg font-semibold text-gray-950">Summary</h2>

              <div className="mt-4 divide-y divide-gray-200 text-sm">
                <SummaryRow label="Listing" value={`For ${listingText}`} />
                <SummaryRow
                  label="Area"
                  value={`${property.areaValue} ${property.areaUnit}`}
                />
                <SummaryRow label="Muhalla" value={property.muhalla} />
                <SummaryRow label="City" value={property.city} />

                {featureItems.length > 0 ? (
                  <>
                    {featureItems.slice(0, 4).map((item) => (
                      <SummaryRow
                        key={item.label}
                        label={item.label}
                        value={String(item.value)}
                      />
                    ))}
                  </>
                ) : null}
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

function PublicHeader() {
  const user = getUser();

  const dashboardUrl =
    user?.accountType === "admin"
      ? "/admin/dashboard"
      : user?.accountType === "seller"
      ? "/seller/dashboard"
      : "/buyer/dashboard";

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center bg-gray-950 text-sm font-semibold text-white">
            P
          </div>
          <div>
            <p className="text-base font-semibold text-gray-950">PropertyERP</p>
            <p className="text-xs text-gray-500">Real estate platform</p>
          </div>
        </Link>

        {user ? (
          <Link
            to={dashboardUrl}
            className="border border-gray-950 bg-gray-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Dashboard
          </Link>
        ) : (
          <Link
            to="/login"
            className="border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-gray-950 hover:text-gray-950"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-gray-200 p-4 sm:border-b-0 sm:border-r last:border-r-0">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold capitalize text-gray-950">
        {value}
      </p>
    </div>
  );
}

function FeatureBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-950 shadow-sm">
        {icon}
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {label}
        </p>
        <p className="mt-1 text-lg font-semibold text-gray-950">{value}</p>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-semibold capitalize text-gray-950">
        {value || "-"}
      </span>
    </div>
  );
}

function BedIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 11V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6M12 11V6h6a3 3 0 0 1 3 3v2M3 21v-7a3 3 0 0 1 3-3h15v10M3 17h18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BathIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 11h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3ZM7 21v-2M17 21v-2M7 7V5a2 2 0 0 1 4 0v1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 8h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function KitchenIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 3h12v18H6V3ZM9 7h6M9 11h6M12 15v3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LoungeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M4 12h16a2 2 0 0 1 2 2v5H2v-5a2 2 0 0 1 2-2ZM5 21v-2M19 21v-2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GarageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 21V9l8-5 8 5v12M7 21v-8h10v8M7 16h10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FloorIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20h16M6 20V4h12v16M9 8h2M13 8h2M9 12h2M13 12h2M9 16h2M13 16h2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}