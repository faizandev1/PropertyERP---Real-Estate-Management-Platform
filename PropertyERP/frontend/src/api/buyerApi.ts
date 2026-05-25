import { apiClient } from "./apiClient";

export type BuyerDashboardStats = {
  totalInquiries: number;
  newInquiries: number;
  contactedInquiries: number;
  closedInquiries: number;
};

export const getBuyerDashboardStats =
  async (): Promise<BuyerDashboardStats> => {
    const response = await apiClient.get<BuyerDashboardStats>(
      "/api/PropertyInquiry/buyer-dashboard-stats"
    );

    return response.data;
  };