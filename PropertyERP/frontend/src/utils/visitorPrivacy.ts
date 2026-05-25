const VISITOR_ID_KEY = "property_erp_visitor_id";
const COOKIE_CHOICE_KEY = "property_erp_cookie_choice";

export type CookieChoice = "all" | "necessary";

export type VisitorDeviceInfo = {
  visitorId: string;
  consentChoice: CookieChoice;
  capturedAt: string;
  pageUrl: string;
  referrer: string;
  browserUserAgent: string;
  browserLanguage: string;
  platform: string;
  vendor: string;
  cookieEnabled: boolean;
  online: boolean;
  timezone: string;
  timezoneOffsetMinutes: number;
  screenWidth: number;
  screenHeight: number;
  windowWidth: number;
  windowHeight: number;
  colorDepth: number;
  pixelRatio: number;
  deviceType: string;
  browserName: string;
  osName: string;
  approximateCity?: string;
  approximateRegion?: string;
  approximateCountry?: string;
  approximatePostal?: string;
  approximateTimezone?: string;
  approximateIp?: string;
  latitude?: number;
  longitude?: number;
  locationAccuracyMeters?: number;
};

export type CompactVisitorDeviceInfo = {
  v: string;
  c: CookieChoice;
  at: string;
  url: string;
  ref: string;
  dev: string;
  br: string;
  os: string;
  lang: string;
  tz: string;
  scr: string;
  win: string;
  px: number;
  online: boolean;
  city?: string;
  region?: string;
  country?: string;
  ip?: string;
  lat?: number;
  lng?: number;
  acc?: number;
};

function createVisitorId() {
  if (crypto?.randomUUID) {
    return crypto.randomUUID();
  }

  return `visitor_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function getOrCreateVisitorId() {
  const existing = localStorage.getItem(VISITOR_ID_KEY);

  if (existing) return existing;

  const id = createVisitorId();
  localStorage.setItem(VISITOR_ID_KEY, id);

  return id;
}

export function getCookieChoice() {
  return localStorage.getItem(COOKIE_CHOICE_KEY) as CookieChoice | null;
}

export function setCookieChoice(choice: CookieChoice) {
  localStorage.setItem(COOKIE_CHOICE_KEY, choice);
}

export function hasCookieChoice() {
  return Boolean(getCookieChoice());
}

function shortText(value: string | undefined | null, maxLength: number) {
  if (!value) return "";
  return value.length <= maxLength ? value : value.slice(0, maxLength);
}

function detectDeviceType() {
  const width = window.innerWidth;
  const ua = navigator.userAgent.toLowerCase();

  if (/ipad|tablet/.test(ua)) return "Tablet";
  if (/mobi|android|iphone/.test(ua)) return "Mobile";
  if (width <= 767) return "Mobile";
  if (width <= 1024) return "Tablet";

  return "Desktop";
}

function detectBrowserName() {
  const ua = navigator.userAgent;

  if (ua.includes("Edg/")) return "Microsoft Edge";
  if (ua.includes("Chrome/")) return "Chrome";
  if (ua.includes("Safari/") && !ua.includes("Chrome/")) return "Safari";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("OPR/") || ua.includes("Opera")) return "Opera";

  return "Unknown browser";
}

function detectOsName() {
  const ua = navigator.userAgent;

  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac OS")) return "macOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS";
  if (ua.includes("Linux")) return "Linux";

  return "Unknown OS";
}

async function getApproximateIpLocation() {
  try {
    const response = await fetch("https://ipapi.co/json/", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) return null;

    const data = await response.json();

    return {
      approximateCity: shortText(data.city, 60),
      approximateRegion: shortText(data.region, 80),
      approximateCountry: shortText(data.country_name || data.country, 80),
      approximatePostal: shortText(data.postal, 20),
      approximateTimezone: shortText(data.timezone, 80),
      approximateIp: shortText(data.ip, 80),
    };
  } catch {
    return null;
  }
}

async function getPreciseBrowserLocation() {
  if (!navigator.geolocation) return null;

  return new Promise<{
    latitude: number;
    longitude: number;
    locationAccuracyMeters: number;
  } | null>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          locationAccuracyMeters: Math.round(position.coords.accuracy || 0),
        });
      },
      () => resolve(null),
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 1000 * 60 * 10,
      }
    );
  });
}

export async function collectVisitorDeviceInfo({
  choice,
  includeLocation,
}: {
  choice: CookieChoice;
  includeLocation: boolean;
}): Promise<VisitorDeviceInfo> {
  const visitorId = getOrCreateVisitorId();

  const base: VisitorDeviceInfo = {
    visitorId,
    consentChoice: choice,
    capturedAt: new Date().toISOString(),
    pageUrl: window.location.href,
    referrer: document.referrer || "",
    browserUserAgent: navigator.userAgent,
    browserLanguage: navigator.language,
    platform: navigator.platform,
    vendor: navigator.vendor,
    cookieEnabled: navigator.cookieEnabled,
    online: navigator.onLine,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    timezoneOffsetMinutes: new Date().getTimezoneOffset(),
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
    windowWidth: window.innerWidth,
    windowHeight: window.innerHeight,
    colorDepth: window.screen.colorDepth,
    pixelRatio: window.devicePixelRatio || 1,
    deviceType: detectDeviceType(),
    browserName: detectBrowserName(),
    osName: detectOsName(),
  };

  const approximate = includeLocation ? await getApproximateIpLocation() : null;
  const precise = includeLocation ? await getPreciseBrowserLocation() : null;

  return {
    ...base,
    ...(approximate || {}),
    ...(precise || {}),
  };
}

export function toCompactDeviceInfo(
  info: VisitorDeviceInfo
): CompactVisitorDeviceInfo {
  return {
    v: info.visitorId,
    c: info.consentChoice,
    at: info.capturedAt,
    url: shortText(info.pageUrl, 120),
    ref: shortText(info.referrer, 80),
    dev: info.deviceType,
    br: info.browserName,
    os: info.osName,
    lang: shortText(info.browserLanguage, 20),
    tz: shortText(info.timezone, 60),
    scr: `${info.screenWidth}x${info.screenHeight}`,
    win: `${info.windowWidth}x${info.windowHeight}`,
    px: info.pixelRatio,
    online: info.online,
    city: shortText(info.approximateCity, 60) || undefined,
    region: shortText(info.approximateRegion, 80) || undefined,
    country: shortText(info.approximateCountry, 80) || undefined,
    ip: shortText(info.approximateIp, 80) || undefined,
    lat: info.latitude,
    lng: info.longitude,
    acc: info.locationAccuracyMeters,
  };
}

export function stringifyDeviceInfo(info: VisitorDeviceInfo) {
  const compact = toCompactDeviceInfo(info);
  const json = JSON.stringify(compact);

  if (json.length <= 450) {
    return json;
  }

  const smaller: CompactVisitorDeviceInfo = {
    ...compact,
    url: shortText(compact.url, 60),
    ref: shortText(compact.ref, 30),
    region: shortText(compact.region, 40) || undefined,
    country: shortText(compact.country, 40) || undefined,
  };

  const smallerJson = JSON.stringify(smaller);

  return smallerJson.length <= 450 ? smallerJson : smallerJson.slice(0, 450);
}

export function parseDeviceInfo(value?: string | null) {
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}