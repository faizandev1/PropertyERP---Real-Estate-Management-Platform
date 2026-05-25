import { AxiosError } from "axios";
import { apiClient } from "./apiClient";
import type {
  PropertyItem,
  PropertyMedia,
  PropertySearchResponse,
} from "./propertyApi";

export type SellerPropertyListResponse = PropertySearchResponse;

export type CreateSellerPropertyRequest = {
  listingType: string;
  propertyType: string;
  title: string;
  description?: string;
  muhalla: string;
  city: string;
  addressText?: string;
  latitude?: number | null;
  longitude?: number | null;
  price?: number | null;
  hidePrice: boolean;
  areaValue: number;
  areaUnit: string;
  whatsappNumber?: string;
  phoneNumber?: string;
  bedrooms?: number;
  washrooms?: number;
  kitchens?: number;
  lounges?: number;
  garages?: number;
  floors?: number;
};

export type UpdateSellerPropertyRequest = CreateSellerPropertyRequest;

export type SellerPropertyMutationResponse = {
  success: boolean;
  message: string;
  propertyId?: string;
};

export type UploadPhotoResponse = {
  success: boolean;
  message: string;
  fileUrl?: string;
  result?: unknown;
};

const toBackendListingType = (value?: string) => {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sale") return "sell";
  if (cleanValue === "sell") return "sell";
  if (cleanValue === "rent") return "rent";

  return cleanValue;
};

const toFrontendListingType = (value?: string) => {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "sale";
  if (cleanValue === "sale") return "sale";
  if (cleanValue === "rent") return "rent";

  return cleanValue;
};

const toNumberOrZero = (value: unknown) => {
  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? 0 : numberValue;
};

const normalizePropertyListItem = (item: any): PropertyItem => {
  return {
    ...item,
    listingType: toFrontendListingType(item?.listingType),
    bedrooms: toNumberOrZero(item?.bedrooms),
    washrooms: toNumberOrZero(item?.washrooms),
    kitchens: toNumberOrZero(item?.kitchens),
    lounges: toNumberOrZero(item?.lounges),
    garages: toNumberOrZero(item?.garages),
    floors: toNumberOrZero(item?.floors),
  } as PropertyItem;
};

const normalizePropertyListResponse = (data: any): SellerPropertyListResponse => {
  if (Array.isArray(data)) {
    return {
      success: true,
      message: "Properties loaded.",
      totalRecords: data.length,
      page: 1,
      pageSize: data.length,
      totalPages: 1,
      items: data.map(normalizePropertyListItem),
    };
  }

  if (data?.items) {
    return {
      success: data.success ?? true,
      message: data.message ?? "Properties loaded.",
      totalRecords: data.totalRecords ?? data.items.length,
      page: data.page ?? 1,
      pageSize: data.pageSize ?? data.items.length,
      totalPages: data.totalPages ?? 1,
      items: data.items.map(normalizePropertyListItem),
    };
  }

  return {
    success: false,
    message: data?.message || "Invalid property response format.",
    totalRecords: 0,
    page: 1,
    pageSize: 0,
    totalPages: 0,
    items: [],
  };
};

const normalizePropertyDetailResponse = (data: any): PropertyItem => {
  const property = data?.property || data?.item || data;

  return {
    ...property,
    listingType: toFrontendListingType(property?.listingType),
    bedrooms: toNumberOrZero(property?.bedrooms),
    washrooms: toNumberOrZero(property?.washrooms),
    kitchens: toNumberOrZero(property?.kitchens),
    lounges: toNumberOrZero(property?.lounges),
    garages: toNumberOrZero(property?.garages),
    floors: toNumberOrZero(property?.floors),
  } as PropertyItem;
};

const buildCreatePayload = (data: CreateSellerPropertyRequest) => {
  return {
    ...data,
    listingType: toBackendListingType(data.listingType),
    bedrooms: Number(data.bedrooms || 0),
    washrooms: Number(data.washrooms || 0),
    kitchens: Number(data.kitchens || 0),
    lounges: Number(data.lounges || 0),
    garages: Number(data.garages || 0),
    floors: Number(data.floors || 0),
  };
};

const buildUpdatePayload = (
  propertyId: string,
  data: UpdateSellerPropertyRequest
) => {
  return {
    propertyId,
    listingType: toBackendListingType(data.listingType),
    propertyType: data.propertyType,
    title: data.title,
    description: data.description,
    muhalla: data.muhalla,
    city: data.city,
    addressText: data.addressText,
    latitude: data.latitude,
    longitude: data.longitude,
    price: data.price,
    hidePrice: data.hidePrice,
    areaValue: data.areaValue,
    areaUnit: data.areaUnit,
    whatsappNumber: data.whatsappNumber,
    phoneNumber: data.phoneNumber,
    bedrooms: Number(data.bedrooms || 0),
    washrooms: Number(data.washrooms || 0),
    kitchens: Number(data.kitchens || 0),
    lounges: Number(data.lounges || 0),
    garages: Number(data.garages || 0),
    floors: Number(data.floors || 0),
  };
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

export const getMySellerProperties =
  async (): Promise<SellerPropertyListResponse> => {
    const response = await apiClient.get("/api/Property/my-properties");
    return normalizePropertyListResponse(response.data);
  };

export const getSellerPropertyDetail = async (
  propertyId: string
): Promise<PropertyItem> => {
  const response = await apiClient.get(
    `/api/Property/my-properties/${propertyId}`
  );

  return normalizePropertyDetailResponse(response.data);
};

export const createSellerProperty = async (
  data: CreateSellerPropertyRequest
): Promise<SellerPropertyMutationResponse> => {
  const response = await apiClient.post<SellerPropertyMutationResponse>(
    "/api/Property/create",
    buildCreatePayload(data)
  );

  return response.data;
};

export const updateSellerProperty = async (
  propertyId: string,
  data: UpdateSellerPropertyRequest
): Promise<SellerPropertyMutationResponse> => {
  const response = await apiClient.put<SellerPropertyMutationResponse>(
    "/api/Property/update",
    buildUpdatePayload(propertyId, data)
  );

  return response.data;
};

export const toggleSellerPropertyBooked = async (
  propertyId: string,
  isBooked: boolean
): Promise<SellerPropertyMutationResponse> => {
  const response = await apiClient.post<SellerPropertyMutationResponse>(
    "/api/Property/toggle-booked",
    {
      propertyId,
      isBooked,
    }
  );

  return response.data;
};

export const deleteSellerProperty = async (
  propertyId: string
): Promise<SellerPropertyMutationResponse> => {
  const response = await apiClient.post<SellerPropertyMutationResponse>(
    "/api/Property/delete",
    {
      propertyId,
    }
  );

  return response.data;
};

export const getSellerPropertyMedia = async (
  propertyId: string
): Promise<PropertyMedia[]> => {
  const response = await apiClient.get<PropertyMedia[]>(
    `/api/Property/${propertyId}/media`
  );

  return response.data;
};

export const uploadSellerPropertyPhoto = async (
  propertyId: string,
  file: File,
  isPrimary: boolean,
  sortOrder: number
): Promise<UploadPhotoResponse> => {
  const formData = new FormData();

  formData.append("PropertyId", propertyId);
  formData.append("File", file);
  formData.append("SortOrder", String(sortOrder));
  formData.append("IsPrimary", String(isPrimary));

  const response = await apiClient.post<UploadPhotoResponse>(
    "/api/Property/upload-media",
    formData
  );

  return response.data;
};

export const addSellerPropertyMediaByUrl = async (data: {
  propertyId: string;
  mediaType: "image" | "video";
  fileUrl: string;
  sortOrder: number;
  isPrimary: boolean;
}): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>(
    "/api/Property/add-media",
    data
  );

  return response.data;
};

export const deleteSellerPropertyPhoto = async (
  mediaId: string
): Promise<{ success: boolean; message: string }> => {
  const response = await apiClient.post<{ success: boolean; message: string }>(
    "/api/Property/delete-media",
    {
      mediaId,
    }
  );

  return response.data;
};

export type { PropertyItem, PropertyMedia };  