import { AxiosError } from "axios";
import { apiClient } from "./apiClient";

export type SellerInquiryItem = {
  inquiryId: string;
  propertyId: string;
  buyerUserId?: string | null;
  name: string;
  phoneNumber: string;
  inquiryMessage?: string | null;
  message?: string | null;
  status: string;
  propertyTitle?: string | null;
  title?: string | null;
  createdAt: string;
};

export type SellerInquiryListResponse = {
  success: boolean;
  message: string;
  totalRecords: number;
  totalInquiries: number;
  items: SellerInquiryItem[];
};

export type UpdateInquiryStatusResponse = {
  success: boolean;
  message: string;
  inquiryId?: string;
  status?: string;
};

export const getApiErrorMessage = (error: unknown): string => {
  const axiosError = error as AxiosError<any>;

  if (axiosError.response) {
    const status = axiosError.response.status;
    const data = axiosError.response.data;

    if (typeof data === "string") {
      return `Status ${status}: ${data}`;
    }

    if (data?.message) {
      return `Status ${status}: ${data.message}`;
    }

    if (data?.title) {
      return `Status ${status}: ${data.title}`;
    }

    if (data?.errors) {
      return `Status ${status}: ${JSON.stringify(data.errors)}`;
    }

    return `Status ${status}: Backend request failed.`;
  }

  if (axiosError.request) {
    return "No response from backend. Check backend is running.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error.";
};

const normalizeInquiryListResponse = (data: any): SellerInquiryListResponse => {
  if (Array.isArray(data)) {
    return {
      success: true,
      message: "Seller inquiries loaded successfully.",
      totalRecords: data.length,
      totalInquiries: data.length,
      items: data,
    };
  }

  if (data?.items && Array.isArray(data.items)) {
    return {
      success: data.success ?? true,
      message: data.message ?? "Seller inquiries loaded successfully.",
      totalRecords: data.totalRecords ?? data.items.length,
      totalInquiries: data.totalInquiries ?? data.items.length,
      items: data.items,
    };
  }

  if (data?.inquiries && Array.isArray(data.inquiries)) {
    return {
      success: data.success ?? true,
      message: data.message ?? "Seller inquiries loaded successfully.",
      totalRecords: data.totalRecords ?? data.inquiries.length,
      totalInquiries: data.totalInquiries ?? data.inquiries.length,
      items: data.inquiries,
    };
  }

  return {
    success: false,
    message: data?.message || "Invalid inquiry response format.",
    totalRecords: 0,
    totalInquiries: 0,
    items: [],
  };
};

export const getSellerInquiries =
  async (): Promise<SellerInquiryListResponse> => {
    const response = await apiClient.get("/api/PropertyInquiry/my-seller-inquiries");

    return normalizeInquiryListResponse(response.data);
  };

export const updateSellerInquiryStatus = async (
  inquiryId: string,
  status: string
): Promise<UpdateInquiryStatusResponse> => {
  const response = await apiClient.post<UpdateInquiryStatusResponse>(
    "/api/PropertyInquiry/update-status",
    {
      inquiryId,
      status,
    }
  );

  return response.data;
};