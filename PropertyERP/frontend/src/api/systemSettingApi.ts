import { apiClient } from "./apiClient";

export type SystemSettingItem = {
  settingId?: string;
  id?: string;
  settingKey: string;
  settingValue: string;
  description?: string | null;
  isPublic: boolean;
  groupName?: string | null;
  inputType?: string | null;
  sortOrder?: number;
};

export type SystemSettingSaveItem = {
  settingKey: string;
  settingValue: string;
  description?: string | null;
  isPublic?: boolean;
  groupName?: string | null;
  inputType?: string | null;
  sortOrder?: number;
};

export type SystemSettingSaveRequest = {
  settings: SystemSettingSaveItem[];
};

export type SystemSettingSaveResponse = {
  success: boolean;
  message: string;
  item?: SystemSettingItem;
  items?: SystemSettingItem[];
};

function normalizeSetting(item: any): SystemSettingItem {
  return {
    settingId: item?.settingId || item?.id || item?.systemSettingId || "",
    id: item?.id || item?.settingId || item?.systemSettingId || "",
    settingKey: item?.settingKey || item?.key || "",
    settingValue:
      item?.settingValue !== null && item?.settingValue !== undefined
        ? String(item.settingValue)
        : item?.value !== null && item?.value !== undefined
        ? String(item.value)
        : "",
    description: item?.description || "",
    isPublic:
      item?.isPublic === true ||
      item?.isPublic === "true" ||
      item?.isPublic === 1,
    groupName: item?.groupName || item?.group || "General",
    inputType: item?.inputType || item?.type || "text",
    sortOrder: Number(item?.sortOrder || item?.order || 0),
  };
}

function normalizeSettingsResponse(data: any): SystemSettingItem[] {
  if (Array.isArray(data)) {
    return data.map(normalizeSetting).filter((item: SystemSettingItem) => item.settingKey);
  }

  if (Array.isArray(data?.items)) {
    return data.items
      .map(normalizeSetting)
      .filter((item: SystemSettingItem) => item.settingKey);
  }

  if (Array.isArray(data?.settings)) {
    return data.settings
      .map(normalizeSetting)
      .filter((item: SystemSettingItem) => item.settingKey);
  }

  if (data?.item) {
    return [normalizeSetting(data.item)].filter(
      (item: SystemSettingItem) => item.settingKey
    );
  }

  if (data?.settingKey || data?.key) {
    return [normalizeSetting(data)].filter(
      (item: SystemSettingItem) => item.settingKey
    );
  }

  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) => ({
        settingId: key,
        id: key,
        settingKey: key,
        settingValue: value !== null && value !== undefined ? String(value) : "",
        description: "",
        isPublic: true,
        groupName: "General",
        inputType: "text",
        sortOrder: 0,
      }))
      .filter((item: SystemSettingItem) => item.settingKey);
  }

  return [];
}

function normalizeSaveResponse(data: any): SystemSettingSaveResponse {
  if (data?.success !== undefined) {
    const items = normalizeSettingsResponse(data);

    return {
      success:
        data.success === true || data.success === "true" || data.success === 1,
      message: data.message || "Saved.",
      item: data.item ? normalizeSetting(data.item) : items[0],
      items,
    };
  }

  const items = normalizeSettingsResponse(data);

  return {
    success: true,
    message: "Saved.",
    item: items[0],
    items,
  };
}

export function settingsArrayToMap(items: SystemSettingItem[]) {
  return items.reduce<Record<string, string>>((result, item) => {
    if (item.settingKey) {
      result[item.settingKey] = item.settingValue || "";
    }

    return result;
  }, {});
}

export const getPublicSystemSettings = async (): Promise<SystemSettingItem[]> => {
  const endpoints = [
    "/api/SystemSetting/public",
    "/api/SystemSetting/public-settings",
    "/api/SystemSetting",
  ];

  let lastError: any = null;

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.get(endpoint);
      return normalizeSettingsResponse(response.data);
    } catch (error: any) {
      lastError = error;

      if (error?.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError;
};

export const getAdminSystemSettings = async (): Promise<SystemSettingItem[]> => {
  const endpoints = [
    "/api/SystemSetting/admin",
    "/api/SystemSetting/all",
    "/api/SystemSetting",
  ];

  let lastError: any = null;

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.get(endpoint);
      return normalizeSettingsResponse(response.data);
    } catch (error: any) {
      lastError = error;

      if (error?.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError;
};

export const seedDefaultSystemSettings = async (): Promise<SystemSettingItem[]> => {
  const endpoints = [
    "/api/SystemSetting/seed-defaults",
    "/api/SystemSetting/seed",
    "/api/SystemSetting/defaults",
  ];

  let lastError: any = null;

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.post(endpoint, {});
      const items = normalizeSettingsResponse(response.data);

      if (items.length > 0) {
        return items;
      }

      return await getAdminSystemSettings();
    } catch (error: any) {
      lastError = error;

      if (error?.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError;
};

export const saveSystemSettings = async (
  data: SystemSettingSaveRequest
): Promise<SystemSettingSaveResponse> => {
  const endpoints = [
    "/api/SystemSetting/save",
    "/api/SystemSetting/bulk-save",
    "/api/SystemSetting",
  ];

  let lastError: any = null;

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.post(endpoint, data);
      return normalizeSaveResponse(response.data);
    } catch (error: any) {
      lastError = error;

      if (error?.response?.status !== 404) {
        throw error;
      }
    }
  }

  throw lastError;
};

export const upsertSystemSetting = async (
  data: SystemSettingSaveItem
): Promise<SystemSettingSaveResponse> => {
  const endpoints = [
    "/api/SystemSetting/upsert",
    "/api/SystemSetting/save-one",
    "/api/SystemSetting",
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await apiClient.post(endpoint, data);
      return normalizeSaveResponse(response.data);
    } catch (error: any) {
      if (error?.response?.status !== 404 && error?.response?.status !== 405) {
        throw error;
      }
    }
  }

  return saveSystemSettings({
    settings: [data],
  });
};

export const updateSystemSetting = async (
  settingKey: string,
  settingValue: string
): Promise<SystemSettingSaveResponse> => {
  return upsertSystemSetting({
    settingKey,
    settingValue,
    isPublic: true,
  });
};