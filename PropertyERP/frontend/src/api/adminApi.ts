import { apiClient } from "./apiClient";

export type AdminDashboardStats = {
  totalUsers: number;
  totalBuyers: number;
  totalSellers: number;
  pendingSellers: number;
  approvedSellers: number;
  totalProperties: number;
  pendingProperties: number;
  approvedProperties: number;
  liveProperties: number;
  totalInquiries: number;
  newInquiries: number;
  todayInquiries: number;
};

export type AdminReportPeriod = {
  newUsers: number;
  newProperties: number;
  newInquiries: number;
  visitorEvents: number;
  pageViews: number;
  propertyClicks: number;
  contactClicks: number;
  searchEvents: number;
};

export type AdminUserReport = {
  totalUsers: number;
  buyers: number;
  sellers: number;
  admins: number;
  activeUsers: number;
  blockedUsers: number;
};

export type AdminSellerReport = {
  totalSellerProfiles: number;
  pendingSellers: number;
  approvedSellers: number;
  rejectedSellers: number;
  blockedSellers: number;
};

export type AdminPropertyReport = {
  totalProperties: number;
  pendingProperties: number;
  approvedProperties: number;
  rejectedProperties: number;
  deletedProperties: number;
  liveProperties: number;
  inactiveProperties: number;
  bookedProperties: number;
  sellProperties: number;
  rentProperties: number;
};

export type AdminInquiryReport = {
  totalInquiries: number;
  newInquiries: number;
  contactedInquiries: number;
  closedInquiries: number;
};

export type AdminVisitorReport = {
  totalVisitorEvents: number;
  pageViews: number;
  propertyClicks: number;
  contactClicks: number;
  searchEvents: number;
};

export type AdminReportSummary = {
  success: boolean;
  message: string;
  today: AdminReportPeriod;
  last7Days: AdminReportPeriod;
  last30Days: AdminReportPeriod;
  users: AdminUserReport;
  sellers: AdminSellerReport;
  properties: AdminPropertyReport;
  inquiries: AdminInquiryReport;
  visitors: AdminVisitorReport;
};

export type AdminDailyChartItem = {
  date: string;
  count: number;
};

export type AdminNameCountChartItem = {
  name: string;
  count: number;
};

export type AdminChartReport = {
  success: boolean;
  message: string;
  dailyUsers: AdminDailyChartItem[];
  dailyProperties: AdminDailyChartItem[];
  dailyInquiries: AdminDailyChartItem[];
  dailyVisitorEvents: AdminDailyChartItem[];
  propertyTypeCounts: AdminNameCountChartItem[];
  cityCounts: AdminNameCountChartItem[];
  sellerStatusCounts: AdminNameCountChartItem[];
  propertyStatusCounts: AdminNameCountChartItem[];
};

export type AdminPropertyItem = {
  success?: boolean;
  message?: string;
  propertyId: string;
  sellerProfileId: string;
  sellerName: string;
  listingType: string;
  propertyType: string;
  title: string;
  muhalla: string;
  city: string;
  price?: number | null;
  hidePrice: boolean;
  areaValue: number;
  areaUnit: string;
  approvalStatus: string;
  liveStatus: string;
  isBooked: boolean;
  createdAt: string;
};

export type AdminActionResponse = {
  success: boolean;
  message: string;
};

export type VisitorEventItem = {
  success?: boolean;
  message?: string;
  eventId?: string | null;
  visitorId: string;
  userId?: string | null;
  eventType: string;
  pageUrl?: string | null;
  propertyId?: string | null;
  ipAddress?: string | null;
  deviceInfo?: string | null;
  extraData?: string | null;
  createdAt: string;
};

export type CookieConsentItem = {
  success?: boolean;
  message?: string;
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

export type AdminPropertyFilters = {
  approvalStatus?: string;
  liveStatus?: string;
  sellerProfileId?: string;
  city?: string;
  muhalla?: string;
  propertyType?: string;
};

function normalizeListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "sale";
  if (cleanValue === "sale") return "sale";
  if (cleanValue === "rent") return "rent";

  return cleanValue;
}

function normalizeAdminProperty(item: any): AdminPropertyItem {
  return {
    ...item,
    propertyId: String(item.propertyId),
    sellerProfileId: String(item.sellerProfileId),
    listingType: normalizeListingType(item.listingType),
  };
}

function normalizeAdminProperties(data: any): AdminPropertyItem[] {
  if (Array.isArray(data)) {
    return data.map(normalizeAdminProperty);
  }

  if (Array.isArray(data?.items)) {
    return data.items.map(normalizeAdminProperty);
  }

  if (Array.isArray(data?.properties)) {
    return data.properties.map(normalizeAdminProperty);
  }

  return [];
}

export const getAdminDashboardStats = async (): Promise<AdminDashboardStats> => {
  const response = await apiClient.get<AdminDashboardStats>(
    "/api/Admin/dashboard-stats"
  );

  return response.data;
};

export const getAdminReportSummary =
  async (): Promise<AdminReportSummary> => {
    const response = await apiClient.get<AdminReportSummary>(
      "/api/AdminReport/summary"
    );

    return response.data;
  };

export const getAdminReportCharts = async (): Promise<AdminChartReport> => {
  const response = await apiClient.get<AdminChartReport>(
    "/api/AdminReport/charts"
  );

  return response.data;
};

export const getAdminProperties = async (
  filters?: AdminPropertyFilters
): Promise<AdminPropertyItem[]> => {
  const response = await apiClient.get("/api/Admin/properties", {
    params: filters || {},
  });

  return normalizeAdminProperties(response.data);
};

export const getPendingAdminProperties =
  async (): Promise<AdminPropertyItem[]> => {
    const response = await apiClient.get("/api/Admin/pending-properties");
    return normalizeAdminProperties(response.data);
  };

export const approveAdminProperty = async (
  propertyId: string,
  note = "Approved from admin dashboard."
): Promise<AdminActionResponse> => {
  const response = await apiClient.post<AdminActionResponse>(
    "/api/Admin/approve-property",
    {
      propertyId,
      note,
    }
  );

  return response.data;
};

export const rejectAdminProperty = async (
  propertyId: string,
  note = "Rejected from admin dashboard."
): Promise<AdminActionResponse> => {
  const response = await apiClient.post<AdminActionResponse>(
    "/api/Admin/reject-property",
    {
      propertyId,
      note,
    }
  );

  return response.data;
};

export const restoreAdminProperty = async (
  propertyId: string,
  note = "Restored from admin dashboard."
): Promise<AdminActionResponse> => {
  const response = await apiClient.post<AdminActionResponse>(
    "/api/Admin/restore-property",
    {
      propertyId,
      note,
    }
  );

  return response.data;
};

export const getRecentVisitorEvents = async (): Promise<VisitorEventItem[]> => {
  const response = await apiClient.get<VisitorEventItem[]>(
    "/api/Tracking/recent"
  );

  return Array.isArray(response.data) ? response.data : [];
};

export const getRecentCookieConsents =
  async (): Promise<CookieConsentItem[]> => {
    const response = await apiClient.get<CookieConsentItem[]>(
      "/api/CookieConsent/recent"
    );

    return Array.isArray(response.data) ? response.data : [];
  };