import { apiClient } from "./apiClient";

export type CookieConsentPayload = {
  visitorId: string;
  necessaryAllowed: boolean;
  analyticsAllowed: boolean;
  locationAllowed: boolean;
  deviceInfo?: string;
};

export type CookieConsentResponse = {
  success: boolean;
  message: string;
  consentId?: string | null;
  visitorId: string;
  userId?: string | null;
  necessaryAllowed: boolean;
  analyticsAllowed: boolean;
  locationAllowed: boolean;
  ipAddress?: string | null;
  deviceInfo?: string | null;
  consentedAt: string;
};

export type VisitorEventPayload = {
  visitorId: string;
  eventType: "page_view" | "property_click" | "search" | "contact_click";
  pageUrl?: string;
  propertyId?: string | null;
  deviceInfo?: string;
  extraData?: string;
};

export const saveCookieConsent = async (
  payload: CookieConsentPayload
): Promise<CookieConsentResponse> => {
  const response = await apiClient.post<CookieConsentResponse>(
    "/api/CookieConsent/save",
    payload
  );

  return response.data;
};

export const getLatestCookieConsent = async (
  visitorId: string
): Promise<CookieConsentResponse> => {
  const response = await apiClient.get<CookieConsentResponse>(
    `/api/CookieConsent/latest/${visitorId}`
  );

  return response.data;
};

export const trackVisitorEvent = async (
  payload: VisitorEventPayload
): Promise<void> => {
  await apiClient.post("/api/Tracking/event", payload);
};