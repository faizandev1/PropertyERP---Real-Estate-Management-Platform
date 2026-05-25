import { apiClient } from "./apiClient";

export type CreateInquiryRequest = {
  propertyId: string;
  name: string;
  phoneNumber: string;
  message?: string;
};

export type InquiryResponse = {
  success: boolean;
  message: string;
  inquiryId: string;
  propertyId: string;
  buyerUserId?: string;
  name: string;
  phoneNumber: string;
  inquiryMessage?: string;
  status: string;
  propertyTitle?: string;
  createdAt: string;
};

export const createPropertyInquiry = async (
  data: CreateInquiryRequest
): Promise<InquiryResponse> => {
  const response = await apiClient.post<InquiryResponse>(
    "/api/PropertyInquiry/create",
    data
  );

  return response.data;
};