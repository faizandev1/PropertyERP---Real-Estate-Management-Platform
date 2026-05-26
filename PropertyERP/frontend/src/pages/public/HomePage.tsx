import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  searchLiveProperties,
  type PropertyItem,
  type PropertySearchRequest,
} from "../../api/propertyApi";
import {
  getPublicSystemSettings,
  settingsArrayToMap,
} from "../../api/systemSettingApi";
import PropertyMap, { type PropertyMapPoint } from "../../components/PropertyMap";
import { searchRabwahMuhallas } from "../../utils/rabwahLocations";
import { clearAuthData, getUser } from "../../utils/authStorage";
import type { LoginResponse } from "../../types/auth";

const API_BASE_URL = "https://localhost:7100";
const DEFAULT_CITY = "Rabwah";

type SearchFormState = {
  city: string;
  muhalla: string;
  listingType: string;
  propertyType: string;
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
  sortBy: string;
};

type HomeStyle = {
  cardRadiusClass: string;
  cardShadowClass: string;
  inputStyle: CSSProperties;
  filterStyle: CSSProperties;
  pageBackgroundColor: string;
};

function getAssetUrl(value?: string) {
  if (!value) return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  if (value.startsWith("/")) return `${API_BASE_URL}${value}`;
  return `${API_BASE_URL}/${value}`;
}

function getMediaUrl(fileUrl?: string) {
  if (!fileUrl) return "";
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    return fileUrl;
  }
  if (fileUrl.startsWith("/")) return `${API_BASE_URL}${fileUrl}`;
  return `${API_BASE_URL}/${fileUrl}`;
}

function toBackendListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sale") return "sell";
  if (cleanValue === "sell") return "sell";
  if (cleanValue === "rent") return "rent";

  return "";
}

function toFrontendListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "sale";
  if (cleanValue === "sale") return "sale";
  if (cleanValue === "rent") return "rent";

  return cleanValue;
}

function getDashboardPath(user?: LoginResponse | null) {
  if (!user) return "/login";
  if (user.accountType === "admin") return "/admin/dashboard";
  if (user.accountType === "seller") return "/seller/dashboard";
  return "/buyer/dashboard";
}

function getInitials(name?: string) {
  const cleanName = (name || "User").trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return cleanName.charAt(0).toUpperCase() || "U";
}

function getPropertyCardImage(property: PropertyItem) {
  const item = property as any;

  const image =
    item.primaryImageUrl ||
    item.primaryMediaUrl ||
    item.imageUrl ||
    item.mainImageUrl ||
    item.coverImageUrl ||
    item.thumbnailUrl ||
    item.fileUrl ||
    item.mediaUrl ||
    item.photoUrl ||
    item.pictureUrl ||
    item.image ||
    item.primaryImage ||
    item.media?.[0]?.fileUrl ||
    item.media?.[0]?.url ||
    item.media?.[0]?.mediaUrl ||
    item.propertyMedia?.[0]?.fileUrl ||
    item.propertyMedia?.[0]?.url ||
    item.propertyMedia?.[0]?.mediaUrl ||
    item.mediaItems?.[0]?.fileUrl ||
    item.mediaItems?.[0]?.url ||
    item.photos?.[0]?.fileUrl ||
    item.photos?.[0]?.url ||
    item.images?.[0]?.fileUrl ||
    item.images?.[0]?.url ||
    "";

  return getMediaUrl(image);
}

function formatPrice(price?: number) {
  if (!price && price !== 0) return "Price on request";

  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatPostedDate(value?: string) {
  if (!value) return "Recently posted";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return "Posted just now";
  if (diffMinutes < 60) return `Posted ${diffMinutes} min ago`;
  if (diffHours < 24) {
    return `Posted ${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  }
  if (diffDays === 1) return "Posted yesterday";
  if (diffDays < 30) return `Posted ${diffDays} days ago`;

  return date.toLocaleDateString();
}

function getSetting(
  settings: Record<string, string>,
  key: string,
  fallback: string
) {
  return settings[key] || fallback;
}

function getNumberSetting(
  settings: Record<string, string>,
  key: string,
  fallback: number
) {
  const value = Number(settings[key]);
  return Number.isNaN(value) ? fallback : value;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getHeroHeightClass(value?: string) {
  if (value === "small") return "min-h-[560px]";
  if (value === "large") return "min-h-[800px]";
  return "min-h-[680px]";
}

function getCardRadiusClass(value?: string) {
  if (value === "small") return "rounded-xl";
  if (value === "large") return "rounded-3xl";
  return "rounded-2xl";
}

function getCardShadowClass(value?: string) {
  if (value === "none") return "shadow-none";
  if (value === "strong") return "shadow-xl shadow-slate-300/50";
  return "shadow-sm";
}

function getFilterShadow(value?: string) {
  if (value === "none") return "none";
  if (value === "strong") return "0 30px 90px rgba(15, 23, 42, 0.24)";
  return "0 22px 65px rgba(15, 23, 42, 0.16)";
}

function createHomeStyle(settings: Record<string, string>): HomeStyle {
  const filterBackgroundOpacity =
    clamp(getNumberSetting(settings, "home_filter_background_opacity", 98), 0, 100) /
    100;

  const filterBorderOpacity =
    clamp(getNumberSetting(settings, "home_filter_border_opacity", 100), 0, 100) /
    100;

  const filterInputOpacity =
    clamp(getNumberSetting(settings, "home_filter_input_opacity", 100), 0, 100) /
    100;

  const filterBlur = clamp(
    getNumberSetting(settings, "home_filter_blur", 10),
    0,
    30
  );

  const pageBackgroundColor =
    settings.home_section_background_color || "#f8fafc";

  return {
    cardRadiusClass: getCardRadiusClass(settings.home_card_radius),
    cardShadowClass: getCardShadowClass(settings.home_card_shadow),
    pageBackgroundColor,
    filterStyle: {
      backgroundColor: `rgba(255, 255, 255, ${filterBackgroundOpacity})`,
      borderColor: `rgba(226, 232, 240, ${filterBorderOpacity})`,
      backdropFilter: `blur(${filterBlur}px)`,
      WebkitBackdropFilter: `blur(${filterBlur}px)`,
      boxShadow: getFilterShadow(settings.home_filter_shadow),
    },
    inputStyle: {
      backgroundColor: `rgba(255, 255, 255, ${filterInputOpacity})`,
    },
  };
}

function getPropertyMapPoint(property: PropertyItem): PropertyMapPoint | null {
  const item = property as any;

  const latitude =
    item.latitude ??
    item.lat ??
    item.locationLatitude ??
    item.geoLatitude ??
    null;

  const longitude =
    item.longitude ??
    item.lng ??
    item.lon ??
    item.locationLongitude ??
    item.geoLongitude ??
    null;

  if (latitude === null || latitude === undefined) return null;
  if (longitude === null || longitude === undefined) return null;

  const areaValue =
    item.areaValue ??
    item.area ??
    item.size ??
    item.totalArea ??
    null;

  const areaUnit = item.areaUnit ?? item.unit ?? item.sizeUnit ?? "";

  const areaText =
    areaValue !== null && areaValue !== undefined
      ? `${areaValue} ${areaUnit}`.trim()
      : "";

  return {
    id: String(property.propertyId),
    title: property.title,
    city: property.city,
    muhalla: property.muhalla,
    addressText: item.addressText || item.address || "",
    propertyType: property.propertyType,
    listingType: toFrontendListingType(property.listingType),
    priceText: formatPrice(property.price),
    areaText,
    latitude: Number(latitude),
    longitude: Number(longitude),
  };
}

function getBrowserPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location is not supported in this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000,
    });
  });
}

export default function HomePage() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<LoginResponse | null>(() =>
    getUser()
  );
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [muhallaFocused, setMuhallaFocused] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [nearLocationLoading, setNearLocationLoading] = useState(false);
  const [nearLocationActive, setNearLocationActive] = useState(false);
  const [nearLocationText, setNearLocationText] = useState("");

  const [form, setForm] = useState<SearchFormState>({
    city: DEFAULT_CITY,
    muhalla: "",
    listingType: "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
    minArea: "",
    maxArea: "",
    sortBy: "newest",
  });

  const homeStyle = useMemo(() => createHomeStyle(settings), [settings]);

  const muhallaSuggestions = useMemo(() => {
    if (!form.muhalla.trim()) return [];
    return searchRabwahMuhallas(form.muhalla, 10).map((item) => item.name);
  }, [form.muhalla]);

  const mapPoints = useMemo(() => {
    return properties
      .map((property) => getPropertyMapPoint(property))
      .filter(Boolean) as PropertyMapPoint[];
  }, [properties]);

  const siteName = getSetting(settings, "site_name", "Rabwah Properties");

  const siteTagline = getSetting(
    settings,
    "site_tagline",
    "Rabwah property platform"
  );

  const heroTitle = getSetting(
    settings,
    "home_hero_title",
    "Find property in Rabwah"
  );

  const heroSubtitle = getSetting(
    settings,
    "home_hero_subtitle",
    "Search homes, plots, shops and rental houses by area, price and property type."
  );

  const heroImage = getAssetUrl(settings.home_hero_background_image);

  const heroOverlayColor = getSetting(
    settings,
    "home_hero_overlay_color",
    "#020617"
  );

  const heroOverlayOpacity = clamp(
    getNumberSetting(settings, "home_hero_overlay_opacity", 32),
    0,
    90
  );

  const heroTextColor =
    settings.home_hero_text_color === "dark" ? "dark" : "light";

  const heroAlignment =
    settings.home_hero_alignment === "center" ? "center" : "left";

  const heroHeight = settings.home_hero_height || "medium";

  const heroTextClass =
    heroTextColor === "dark" ? "text-slate-950" : "text-white";

  const heroSubtitleClass =
    heroTextColor === "dark" ? "text-slate-700" : "text-white/90";

  const footerAbout = getSetting(
    settings,
    "footer_about_text",
    "Rabwah Properties helps buyers, sellers and tenants search property listings in one clean platform."
  );

  const footerCopyright = getSetting(
    settings,
    "footer_copyright_text",
    "© 2026 Rabwah Properties. All rights reserved."
  );

  const dashboardPath = getDashboardPath(currentUser);

  const footerLinks = useMemo(
    () => [
      {
        label: settings.footer_link_1_label || "About us",
        url: settings.footer_link_1_url || "/about",
      },
      {
        label: settings.footer_link_2_label || "Contact",
        url: settings.footer_link_2_url || "/contact",
      },
      {
        label: settings.footer_link_3_label || "Properties",
        url: settings.footer_link_3_url || "/#properties",
      },
    ],
    [settings]
  );

  const resultText = nearLocationActive
    ? `${properties.length} nearby result${
        properties.length === 1 ? "" : "s"
      } found within 5 km`
    : `${properties.length} result${
        properties.length === 1 ? "" : "s"
      } found in Rabwah`;

  const loadSettings = async () => {
    setSettingsLoading(true);

    try {
      const response = await getPublicSystemSettings();
      setSettings(settingsArrayToMap(response));
    } catch (error) {
      console.log("Public settings error:", error);
    } finally {
      setSettingsLoading(false);
    }
  };

  const loadProperties = async (request?: PropertySearchRequest) => {
    setLoading(true);

    try {
      const response = await searchLiveProperties(
        request || { city: DEFAULT_CITY, sortBy: "newest" }
      );

      setProperties(response.items || []);
    } catch (error) {
      console.log("Live properties error:", error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
    loadProperties({ city: DEFAULT_CITY, sortBy: "newest" });
  }, []);

  const handleChange = (key: keyof SearchFormState, value: string) => {
    setForm((current) => ({
      ...current,
      [key]: value,
      city: DEFAULT_CITY,
    }));

    if (nearLocationActive) {
      setNearLocationActive(false);
      setNearLocationText("");
    }
  };

  const handleLogout = () => {
    clearAuthData();
    setCurrentUser(null);
    setShowUserMenu(false);
    navigate("/");
  };

  const buildSearchRequest = (
    nextForm: SearchFormState = form
  ): PropertySearchRequest => {
    const listingType = toBackendListingType(nextForm.listingType);

    return {
      city: DEFAULT_CITY,
      muhalla: nextForm.muhalla.trim() || undefined,
      listingType: listingType || undefined,
      propertyType: nextForm.propertyType || undefined,
      minPrice: nextForm.minPrice ? Number(nextForm.minPrice) : undefined,
      maxPrice: nextForm.maxPrice ? Number(nextForm.maxPrice) : undefined,
      minArea: nextForm.minArea ? Number(nextForm.minArea) : undefined,
      maxArea: nextForm.maxArea ? Number(nextForm.maxArea) : undefined,
      sortBy: nextForm.sortBy || "newest",
    };
  };

  const handleSearch = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setMuhallaFocused(false);
    setNearLocationActive(false);
    setNearLocationText("");
    await loadProperties(buildSearchRequest());
  };

  const handleNearLocationSearch = async () => {
    setMuhallaFocused(false);
    setNearLocationLoading(true);

    try {
      const position = await getBrowserPosition();

      const request = buildSearchRequest();

      const nearRequest: PropertySearchRequest = {
        ...request,
        nearLatitude: position.coords.latitude,
        nearLongitude: position.coords.longitude,
        radiusKm: 5,
        sortBy: "nearest",
      };

      await loadProperties(nearRequest);

      setNearLocationActive(true);
      setNearLocationText(
        "Showing properties nearest to your current location within 5 km."
      );

      window.setTimeout(() => {
        document
          .getElementById("find-on-map")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    } catch (error: any) {
      console.log("Near location error:", error);

      setNearLocationActive(false);
      setNearLocationText("");

      if (error?.code === 1) {
        window.alert("Location permission denied. Please allow location access.");
      } else if (error?.message) {
        window.alert(error.message);
      } else {
        window.alert("Could not get your location.");
      }
    } finally {
      setNearLocationLoading(false);
    }
  };

  const handleReset = async () => {
    const resetState: SearchFormState = {
      city: DEFAULT_CITY,
      muhalla: "",
      listingType: "",
      propertyType: "",
      minPrice: "",
      maxPrice: "",
      minArea: "",
      maxArea: "",
      sortBy: "newest",
    };

    setForm(resetState);
    setMuhallaFocused(false);
    setNearLocationActive(false);
    setNearLocationText("");
    await loadProperties({ city: DEFAULT_CITY, sortBy: "newest" });
  };

  const inputClass =
    "h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-950 focus:ring-4 focus:ring-slate-100";

  return (
    <div
      className="min-h-screen text-slate-950"
      style={{ backgroundColor: homeStyle.pageBackgroundColor }}
    >
      <header className="sticky top-0 z-[140] border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-base font-bold text-white shadow-sm">
              {siteName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-bold tracking-tight text-slate-950">
                {siteName}
              </p>
              <p className="truncate text-xs font-medium text-slate-500">
                {siteTagline}
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 lg:flex">
            <a href="#properties" className="hover:text-slate-950">
              Properties
            </a>
            <a href="#rent" className="hover:text-slate-950">
              Rent
            </a>
            <a href="#find-on-map" className="hover:text-slate-950">
              Map
            </a>
            {currentUser?.accountType === "admin" ? (
              <Link to="/admin/settings" className="hover:text-slate-950">
                Settings
              </Link>
            ) : null}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {!currentUser ? (
              <>
                <Link
                  to="/login"
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm hover:border-slate-950"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-2xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
                >
                  Sign up
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserMenu((current) => !current)}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-2 py-2 shadow-sm hover:bg-slate-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white">
                    {getInitials(currentUser.fullName)}
                  </div>

                  <div className="hidden max-w-[160px] text-left sm:block">
                    <p className="truncate text-sm font-bold text-slate-950">
                      {currentUser.fullName}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {currentUser.accountType}
                    </p>
                  </div>

                  <span className="hidden text-slate-400 sm:block">▾</span>
                </button>

                {showUserMenu ? (
                  <div className="absolute right-0 top-14 z-[160] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                    <div className="border-b border-slate-100 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 text-sm font-bold text-white">
                          {getInitials(currentUser.fullName)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-950">
                            {currentUser.fullName}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {currentUser.phone}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-2">
                      <Link
                        to={dashboardPath}
                        onClick={() => setShowUserMenu(false)}
                        className="block rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Dashboard
                      </Link>

                      {currentUser.accountType === "admin" ? (
                        <Link
                          to="/admin/settings"
                          onClick={() => setShowUserMenu(false)}
                          className="block rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Website Settings
                        </Link>
                      ) : null}

                      <Link
                        to="/notifications"
                        onClick={() => setShowUserMenu(false)}
                        className="block rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Notifications
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-bold text-red-600 hover:bg-red-50"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </header>

      <main>
        <section
          className={[
            "relative overflow-visible",
            getHeroHeightClass(heroHeight),
          ].join(" ")}
        >
          <div className="absolute inset-0 overflow-hidden">
            {heroImage ? (
              <img
                src={heroImage}
                alt="Rabwah properties"
                className="absolute inset-0 h-full w-full object-cover"
                loading="eager"
              />
            ) : (
              <div className="absolute inset-0 bg-slate-100" />
            )}

            <div
              className="absolute inset-0"
              style={{
                backgroundColor: heroOverlayColor,
                opacity: heroOverlayOpacity / 100,
              }}
            />
          </div>

          <div className="relative mx-auto flex min-h-[inherit] max-w-7xl flex-col justify-center px-4 py-14 sm:px-6 lg:px-8">
            <div
              className={
                heroAlignment === "center"
                  ? "mx-auto max-w-4xl text-center"
                  : "max-w-4xl text-left"
              }
            >
              <h1
                className={[
                  "max-w-4xl text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl",
                  heroTextClass,
                  heroTextColor === "light"
                    ? "[text-shadow:0_2px_22px_rgba(0,0,0,.35)]"
                    : "",
                ].join(" ")}
              >
                {settingsLoading ? "Find property in Rabwah" : heroTitle}
              </h1>

              <p
                className={[
                  "mt-6 max-w-2xl text-base leading-8 sm:text-lg",
                  heroSubtitleClass,
                  heroAlignment === "center" ? "mx-auto" : "",
                  heroTextColor === "light"
                    ? "[text-shadow:0_2px_18px_rgba(0,0,0,.30)]"
                    : "",
                ].join(" ")}
              >
                {heroSubtitle}
              </p>

              <div
                className={[
                  "mt-8 flex flex-col gap-3 sm:flex-row",
                  heroAlignment === "center" ? "justify-center" : "",
                ].join(" ")}
              >
                <a
                  href="#properties"
                  className="rounded-2xl bg-white px-6 py-3.5 text-center text-sm font-bold text-slate-950 shadow-sm hover:bg-slate-100"
                >
                  Search properties
                </a>

                <Link
                  to={currentUser ? dashboardPath : "/register?type=seller"}
                  className="rounded-2xl border border-white/50 bg-white/15 px-6 py-3.5 text-center text-sm font-bold text-white backdrop-blur hover:bg-white/25"
                >
                  List property
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleSearch}
              className="relative z-[200] mt-10 w-full overflow-visible rounded-[34px] border p-4 text-slate-950 sm:p-5"
              style={homeStyle.filterStyle}
            >
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-950">
                    Search property
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    {resultText}
                  </p>
                  {nearLocationText ? (
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      {nearLocationText}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleNearLocationSearch}
                    disabled={nearLocationLoading}
                    className={[
                      "inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold shadow-sm disabled:cursor-not-allowed disabled:opacity-60",
                      nearLocationActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-950",
                    ].join(" ")}
                  >
                    <NearIcon />
                    {nearLocationLoading ? "Finding..." : "Near me"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAdvanced((current) => !current)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:border-slate-950"
                  >
                    <FilterIcon />
                    {showAdvanced ? "Hide advanced" : "Advanced filters"}
                  </button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1.1fr_170px_170px_140px]">
                <FieldBox label="City" icon={<LocationIcon />}>
                  <div className="flex h-12 w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-800 shadow-sm">
                    <span>Rabwah</span>
                    <span className="rounded-full bg-slate-950 px-3 py-1 text-[11px] font-bold text-white">
                      Fixed
                    </span>
                  </div>
                </FieldBox>

                <div className="relative z-[400] overflow-visible">
                  <FieldBox label="Area" icon={<MapPinIcon />}>
                    <input
                      value={form.muhalla}
                      onFocus={() => setMuhallaFocused(true)}
                      onBlur={() => {
                        window.setTimeout(() => setMuhallaFocused(false), 180);
                      }}
                      onChange={(event) =>
                        handleChange("muhalla", event.target.value)
                      }
                      placeholder="Muhalla / Area"
                      className={inputClass}
                      style={homeStyle.inputStyle}
                    />
                  </FieldBox>

                  {muhallaFocused && form.muhalla.trim() ? (
                    <div className="absolute left-0 right-0 top-[82px] z-[99999] max-h-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 text-slate-950 shadow-2xl ring-1 ring-slate-900/5">
                      {muhallaSuggestions.length > 0 ? (
                        muhallaSuggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => {
                              handleChange("muhalla", suggestion);
                              setMuhallaFocused(false);
                            }}
                            className="block w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {suggestion}
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-3 text-sm text-slate-500">
                          No suggestion. You can search manually.
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>

                <FieldBox label="Purpose" icon={<PurposeIcon />}>
                  <select
                    value={form.listingType}
                    onChange={(event) =>
                      handleChange("listingType", event.target.value)
                    }
                    className={inputClass}
                    style={homeStyle.inputStyle}
                  >
                    <option value="">Any</option>
                    <option value="sale">Sale</option>
                    <option value="rent">Rent</option>
                  </select>
                </FieldBox>

                <FieldBox label="Type" icon={<HomeIcon />}>
                  <select
                    value={form.propertyType}
                    onChange={(event) =>
                      handleChange("propertyType", event.target.value)
                    }
                    className={inputClass}
                    style={homeStyle.inputStyle}
                  >
                    <option value="">Any</option>
                    <option value="house">House</option>
                    <option value="flat">Flat</option>
                    <option value="shop">Shop</option>
                    <option value="plot">Plot</option>
                    <option value="office">Office</option>
                    <option value="farmhouse">Farmhouse</option>
                  </select>
                </FieldBox>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="h-12 w-full rounded-2xl bg-slate-950 px-5 text-sm font-bold text-white shadow-sm hover:bg-slate-800"
                  >
                    Search
                  </button>
                </div>
              </div>

              {showAdvanced ? (
                <div className="mt-5 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                    <input
                      value={form.minPrice}
                      onChange={(event) =>
                        handleChange("minPrice", event.target.value)
                      }
                      type="number"
                      placeholder="Min price"
                      className={inputClass}
                    />

                    <input
                      value={form.maxPrice}
                      onChange={(event) =>
                        handleChange("maxPrice", event.target.value)
                      }
                      type="number"
                      placeholder="Max price"
                      className={inputClass}
                    />

                    <input
                      value={form.minArea}
                      onChange={(event) =>
                        handleChange("minArea", event.target.value)
                      }
                      type="number"
                      placeholder="Min area"
                      className={inputClass}
                    />

                    <input
                      value={form.maxArea}
                      onChange={(event) =>
                        handleChange("maxArea", event.target.value)
                      }
                      type="number"
                      placeholder="Max area"
                      className={inputClass}
                    />

                    <select
                      value={form.sortBy}
                      onChange={(event) =>
                        handleChange("sortBy", event.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="newest">Newest</option>
                      <option value="price_low">Price low to high</option>
                      <option value="price_high">Price high to low</option>
                      <option value="area_high">Area high to low</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50"
                  >
                    Reset filters
                  </button>
                </div>
              ) : null}
            </form>
          </div>
        </section>

        <section
          id="rent"
          className="relative z-0 border-b border-slate-200 bg-white px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-3">
            <PromoCard
              title="Buy property"
              text="Search available houses, plots and shops in Rabwah."
            />

            <PromoCard
              title="Rent house"
              text="Find rental homes by muhalla, price and property type."
            />

            <PromoCard
              title="Sell property"
              text="Register as seller and submit your property for review."
            />
          </div>
        </section>

        <section
          id="properties"
          className="relative z-0 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">
                Results
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                {nearLocationActive ? "Nearby Properties" : "Live Properties"}
              </h2>
            </div>

            <p className="text-sm font-medium text-slate-500">{resultText}</p>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className={[
                    "h-[360px] animate-pulse bg-white",
                    homeStyle.cardRadiusClass,
                    homeStyle.cardShadowClass,
                  ].join(" ")}
                />
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div
              className={[
                "mt-8 border border-slate-200 bg-white p-10 text-center",
                homeStyle.cardRadiusClass,
                homeStyle.cardShadowClass,
              ].join(" ")}
            >
              <h3 className="text-xl font-semibold text-slate-950">
                No properties found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try changing your search filters or use another area.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard
                  key={property.propertyId}
                  property={property}
                  homeStyle={homeStyle}
                />
              ))}
            </div>
          )}
        </section>

        <section
          id="find-on-map"
          className="relative z-0 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">
                Map
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                {nearLocationActive
                  ? "Nearby properties on map"
                  : "Properties on map"}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Click a pin to open property details.
              </p>
            </div>

            <p className="text-sm font-medium text-slate-500">
              {mapPoints.length} mapped propert
              {mapPoints.length === 1 ? "y" : "ies"}
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-sm">
            <PropertyMap
              points={mapPoints}
              height="560px"
              zoom={nearLocationActive ? 15 : 14}
              satellite
              emptyText="No mapped properties yet. Seller properties need saved latitude and longitude."
              onPointClick={(point) => {
                navigate(`/properties/${point.id}`);
              }}
            />
          </div>
        </section>
      </main>

      <footer className="relative z-0 bg-slate-950 px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-bold text-slate-950">
                {siteName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold">{siteName}</p>
                <p className="text-xs text-slate-400">{siteTagline}</p>
              </div>
            </div>

            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
              {footerAbout}
            </p>

            <p className="mt-5 text-xs text-slate-500">{footerCopyright}</p>
          </div>

          <div className="flex flex-col gap-3 text-sm text-slate-300 md:items-end">
            {footerLinks.map((link) =>
              link.url.startsWith("http") ? (
                <a
                  key={link.label + link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label + link.url}
                  to={link.url}
                  className="hover:text-white"
                >
                  {link.label}
                </Link>
              )
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

function FieldBox({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-xl border border-slate-200 bg-slate-950 text-white shadow-sm">
          {icon}
        </span>
        <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
          {label}
        </label>
      </div>
      {children}
    </div>
  );
}

function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6h16M7 12h10M10 18h4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NearIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 2v3M12 19v3M2 12h3M19 12h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20h16M7 20V8l5-4 5 4v12M10 20v-6h4v6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 21s7-5.2 7-12a7 7 0 1 0-14 0c0 6.8 7 12 7 12Z"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function PurposeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 7h16M7 7V5h10v2M8 7v12m8-12v12M6 19h12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 11.5 12 4l9 7.5M5 10.5V20h14v-9.5M10 20v-5h4v5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PromoCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <h3 className="text-2xl font-semibold tracking-tight text-slate-950">
        {title}
      </h3>
      <p className="mt-3 text-sm leading-7 text-slate-600">{text}</p>
    </div>
  );
}

function PropertyCard({
  property,
  homeStyle,
}: {
  property: PropertyItem;
  homeStyle: HomeStyle;
}) {
  const imageUrl = getPropertyCardImage(property);
  const listingType = toFrontendListingType(property.listingType);
  const listingText = listingType === "rent" ? "Rent" : "Sale";
  const bookedText = property.isBooked ? "Booked" : "Available";

  return (
    <Link
      to={`/properties/${property.propertyId}`}
      className={[
        "group overflow-hidden border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg",
        homeStyle.cardRadiusClass,
        homeStyle.cardShadowClass,
      ].join(" ")}
    >
      <div className="relative h-56 overflow-hidden bg-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={property.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-slate-400">
            No image
          </div>
        )}

        <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm">
          {listingText} · {bookedText}
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm text-slate-500">
              {[property.muhalla, property.city].filter(Boolean).join(", ")}
            </p>

            <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-6 text-slate-950">
              {property.title}
            </h3>
          </div>

          <p className="shrink-0 text-sm font-semibold text-slate-950">
            {formatPrice(property.price)}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
          <span className="capitalize">{property.propertyType}</span>

          {property.areaValue ? (
            <>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span>
                {property.areaValue} {property.areaUnit}
              </span>
            </>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-500">
            {formatPostedDate(property.createdAt)}
          </span>

          <span className="text-sm font-bold text-slate-950">Details →</span>
        </div>
      </div>
    </Link>
  );
}