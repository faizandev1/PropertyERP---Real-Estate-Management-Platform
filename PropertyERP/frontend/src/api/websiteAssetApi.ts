import { apiClient } from "./apiClient";

export type WebsiteAssetUploadResponse = {
  success: boolean;
  message: string;
  fileUrl: string;
};

export const uploadWebsiteAsset = async (
  file: File
): Promise<WebsiteAssetUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<WebsiteAssetUploadResponse>(
    "/api/WebsiteAsset/admin/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};