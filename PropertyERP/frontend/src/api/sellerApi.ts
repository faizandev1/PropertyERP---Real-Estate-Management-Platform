import { apiClient } from "./apiClient";

export type SellerLatestProperty = {
  propertyId: string;
  title: string;
  city?: string;
  muhalla?: string;
  areaValue?: number;
  areaUnit?: string;
  price?: number;
  hidePrice?: boolean;
  approvalStatus?: string;
  liveStatus?: string;
  createdAt?: string;
};

export type SellerLatestInquiry = {
  inquiryId?: string;
  propertyId?: string;
  propertyTitle?: string;
  name?: string;
  phoneNumber?: string;
  inquiryMessage?: string;
  status?: string;
  createdAt?: string;
};

export type SellerDashboardStats = {
  totalProperties: number;
  pendingProperties: number;
  approvedProperties: number;
  rejectedProperties: number;
  liveProperties: number;
  bookedProperties: number;
  totalInquiries: number;
  newInquiries: number;
  contactedInquiries: number;
  closedInquiries: number;
  latestProperties?: SellerLatestProperty[];
  latestInquiries?: SellerLatestInquiry[];
};

export type SellerProfileRequest = {
  fullName: string;
  fatherName: string;
  cnicNumber: string;
  dateOfBirth?: string;
  muhalla: string;
  city: string;
  phoneNumber: string;
  gender: string;
  whatsappNumber?: string;
  simNumber?: string;
  cnicFrontImageUrl?: string;
  cnicBackImageUrl?: string;
  sellerPhotoUrl?: string;
  termsAccepted?: boolean;
};

export type SellerProfileResponse = {
  success: boolean;
  message: string;
  sellerProfileId?: string | null;
  userId?: string | null;
  fullName: string;
  fatherName: string;
  cnicNumber: string;
  dateOfBirth?: string | null;
  muhalla: string;
  city: string;
  phoneNumber: string;
  gender: string;
  whatsappNumber?: string | null;
  simNumber?: string | null;
  cnicFrontImageUrl?: string | null;
  cnicBackImageUrl?: string | null;
  sellerPhotoUrl?: string | null;
  verificationStatus: string;
};

export type UploadSellerDocumentResponse = {
  success: boolean;
  message: string;
  mediaType: string;
  fileUrl: string;
};

function toOptionalString(value: any): string | undefined {
  if (value === null || value === undefined) return undefined;
  return String(value);
}

function toOptionalNumber(value: any): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;

  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? undefined : numberValue;
}

function normalizeLatestProperty(item: any): SellerLatestProperty {
  return {
    propertyId: String(item?.propertyId || item?.id || ""),
    title: String(item?.title || "Untitled property"),
    city: toOptionalString(item?.city),
    muhalla: toOptionalString(item?.muhalla),
    areaValue: toOptionalNumber(item?.areaValue),
    areaUnit: toOptionalString(item?.areaUnit),
    price: toOptionalNumber(item?.price),
    hidePrice:
      item?.hidePrice === true ||
      item?.hidePrice === "true" ||
      item?.hidePrice === 1,
    approvalStatus: toOptionalString(item?.approvalStatus),
    liveStatus: toOptionalString(item?.liveStatus),
    createdAt: toOptionalString(item?.createdAt),
  };
}

function normalizeLatestInquiry(item: any): SellerLatestInquiry {
  return {
    inquiryId: toOptionalString(item?.inquiryId || item?.id),
    propertyId: toOptionalString(item?.propertyId),
    propertyTitle: toOptionalString(item?.propertyTitle || item?.title),
    name: toOptionalString(item?.name || item?.buyerName),
    phoneNumber: toOptionalString(item?.phoneNumber || item?.phone),
    inquiryMessage: toOptionalString(item?.inquiryMessage || item?.message),
    status: toOptionalString(item?.status),
    createdAt: toOptionalString(item?.createdAt),
  };
}

function normalizeSellerDashboardStats(data: any): SellerDashboardStats {
  return {
    totalProperties: Number(data?.totalProperties || 0),
    pendingProperties: Number(data?.pendingProperties || 0),
    approvedProperties: Number(data?.approvedProperties || 0),
    rejectedProperties: Number(data?.rejectedProperties || 0),
    liveProperties: Number(data?.liveProperties || 0),
    bookedProperties: Number(data?.bookedProperties || 0),
    totalInquiries: Number(data?.totalInquiries || 0),
    newInquiries: Number(data?.newInquiries || 0),
    contactedInquiries: Number(data?.contactedInquiries || 0),
    closedInquiries: Number(data?.closedInquiries || 0),
    latestProperties: Array.isArray(data?.latestProperties)
      ? data.latestProperties.map(normalizeLatestProperty)
      : [],
    latestInquiries: Array.isArray(data?.latestInquiries)
      ? data.latestInquiries.map(normalizeLatestInquiry)
      : [],
  };
}

export const getSellerDashboardStats =
  async (): Promise<SellerDashboardStats> => {
    const response = await apiClient.get("/api/SellerDashboard/summary");
    return normalizeSellerDashboardStats(response.data);
  };

export const createSellerProfile = async (
  data: SellerProfileRequest
): Promise<SellerProfileResponse> => {
  const response = await apiClient.post<SellerProfileResponse>(
    "/api/Seller/profile",
    data
  );

  return response.data;
};

export const uploadSellerDocument = async (
  file: File
): Promise<UploadSellerDocumentResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<UploadSellerDocumentResponse>(
    "/api/Upload/property-media",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};