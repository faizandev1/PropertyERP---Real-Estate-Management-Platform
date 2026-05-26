import { apiClient } from "./apiClient";

export type PropertyMedia = {
  mediaId: string;
  propertyId: string;
  mediaType: string;
  fileUrl: string;
  sortOrder: number;
  isPrimary: boolean;
};

export type PropertyItem = {
  propertyId: string;
  sellerProfileId: string;
  listingType: string;
  propertyType: string;
  title: string;
  description?: string;
  muhalla: string;
  city: string;
  addressText?: string;
  latitude?: number;
  longitude?: number;
  price?: number;
  hidePrice: boolean;
  areaValue: number;
  areaUnit: string;
  approvalStatus: string;
  liveStatus: string;
  isBooked: boolean;
  whatsappNumber?: string;
  phoneNumber?: string;
  bedrooms?: number;
  washrooms?: number;
  kitchens?: number;
  lounges?: number;
  garages?: number;
  floors?: number;
  media: PropertyMedia[];
  createdAt: string;
};

export type PropertySearchResponse = {
  success: boolean;
  message: string;
  totalRecords: number;
  page: number;
  pageSize: number;
  totalPages: number;
  items: PropertyItem[];
};

export type PropertyDetailResponse = PropertyItem & {
  success: boolean;
  message: string;
};

export type PropertySearchRequest = {
  listingType?: string;
  propertyType?: string;
  muhalla?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  areaUnit?: string;
  nearLatitude?: number;
  nearLongitude?: number;
  radiusKm?: number;
  sortBy?: string;
  page?: number;
  pageSize?: number;
};

function normalizeListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sell") return "sale";
  if (cleanValue === "sale") return "sale";
  if (cleanValue === "rent") return "rent";

  return cleanValue;
}

function toBackendListingType(value?: string) {
  const cleanValue = (value || "").toLowerCase().trim();

  if (cleanValue === "sale") return "sell";
  if (cleanValue === "sell") return "sell";
  if (cleanValue === "rent") return "rent";

  return cleanValue || null;
}

function normalizeNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;

  const numberValue = Number(value);
  return Number.isNaN(numberValue) ? undefined : numberValue;
}

function normalizePropertyItem(item: any): PropertyItem {
  return {
    ...item,
    listingType: normalizeListingType(item?.listingType),
    latitude: normalizeNumber(item?.latitude),
    longitude: normalizeNumber(item?.longitude),
    price: normalizeNumber(item?.price),
    areaValue: normalizeNumber(item?.areaValue) || 0,
    bedrooms: normalizeNumber(item?.bedrooms) || 0,
    washrooms: normalizeNumber(item?.washrooms) || 0,
    kitchens: normalizeNumber(item?.kitchens) || 0,
    lounges: normalizeNumber(item?.lounges) || 0,
    garages: normalizeNumber(item?.garages) || 0,
    floors: normalizeNumber(item?.floors) || 0,
    media: Array.isArray(item?.media) ? item.media : [],
  } as PropertyItem;
}

function normalizeSearchResponse(data: any): PropertySearchResponse {
  if (Array.isArray(data)) {
    return {
      success: true,
      message: "Properties loaded.",
      totalRecords: data.length,
      page: 1,
      pageSize: data.length,
      totalPages: 1,
      items: data.map(normalizePropertyItem),
    };
  }

  return {
    success: data?.success ?? true,
    message: data?.message || "Properties loaded.",
    totalRecords: Number(data?.totalRecords || data?.items?.length || 0),
    page: Number(data?.page || 1),
    pageSize: Number(data?.pageSize || data?.items?.length || 0),
    totalPages: Number(data?.totalPages || 1),
    items: Array.isArray(data?.items)
      ? data.items.map(normalizePropertyItem)
      : [],
  };
}

function normalizeDetailResponse(data: any): PropertyDetailResponse {
  const property = data?.property || data?.item || data;

  return {
    ...normalizePropertyItem(property),
    success: data?.success ?? true,
    message: data?.message || "Property loaded.",
  };
}

export const searchLiveProperties = async (
  filters: PropertySearchRequest = {}
): Promise<PropertySearchResponse> => {
  const response = await apiClient.post<PropertySearchResponse>(
    "/api/BuyerProperty/search",
    {
      page: filters.page || 1,
      pageSize: filters.pageSize || 12,
      sortBy: filters.sortBy || "newest",
      listingType: toBackendListingType(filters.listingType),
      propertyType: filters.propertyType || null,
      muhalla: filters.muhalla || null,
      city: filters.city || null,
      minPrice: filters.minPrice || null,
      maxPrice: filters.maxPrice || null,
      minArea: filters.minArea || null,
      maxArea: filters.maxArea || null,
      areaUnit: filters.areaUnit || null,
      nearLatitude: filters.nearLatitude || null,
      nearLongitude: filters.nearLongitude || null,
      radiusKm: filters.radiusKm || null,
    }
  );

  return normalizeSearchResponse(response.data);
};

export const getLiveProperties = async (): Promise<PropertySearchResponse> => {
  return searchLiveProperties({
    page: 1,
    pageSize: 12,
    sortBy: "newest",
  });
};

export const getNearbyLiveProperties = async (data: {
  latitude: number;
  longitude: number;
  radiusKm?: number;
  listingType?: string;
  propertyType?: string;
  page?: number;
  pageSize?: number;
}): Promise<PropertySearchResponse> => {
  return searchLiveProperties({
    nearLatitude: data.latitude,
    nearLongitude: data.longitude,
    radiusKm: data.radiusKm || 5,
    listingType: data.listingType,
    propertyType: data.propertyType,
    page: data.page || 1,
    pageSize: data.pageSize || 12,
    sortBy: "nearest",
  });
};

export const getLivePropertyDetail = async (
  propertyId: string
): Promise<PropertyDetailResponse> => {
  const response = await apiClient.get<PropertyDetailResponse>(
    `/api/BuyerProperty/${propertyId}`
  );

  return normalizeDetailResponse(response.data);
};