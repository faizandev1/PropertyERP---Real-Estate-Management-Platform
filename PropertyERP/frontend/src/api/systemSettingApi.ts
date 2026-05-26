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
    return data
      .map(normalizeSetting)
      .filter((item: SystemSettingItem) => item.settingKey);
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
  const response = await apiClient.get("/api/SystemSetting/public");
  return normalizeSettingsResponse(response.data);
};

export const getAdminSystemSettings = async (): Promise<SystemSettingItem[]> => {
  const response = await apiClient.get("/api/SystemSetting/admin/all");
  return normalizeSettingsResponse(response.data);
};

export const seedDefaultSystemSettings = async (): Promise<SystemSettingItem[]> => {
  const response = await apiClient.post("/api/SystemSetting/admin/seed-defaults", {});
  return normalizeSettingsResponse(response.data);
};

export const upsertSystemSetting = async (
  data: SystemSettingSaveItem
): Promise<SystemSettingSaveResponse> => {
  const response = await apiClient.post("/api/SystemSetting/admin/upsert", {
    settingKey: data.settingKey,
    settingValue: data.settingValue ?? "",
    description: data.description || null,
    isPublic: data.isPublic ?? true,
  });

  return normalizeSaveResponse(response.data);
};

export const saveSystemSettings = async (
  data: SystemSettingSaveRequest
): Promise<SystemSettingSaveResponse> => {
  const items: SystemSettingItem[] = [];

  for (const item of data.settings) {
    const response = await upsertSystemSetting(item);

    if (!response.success) {
      return response;
    }

    if (response.item) {
      items.push(response.item);
    }
  }

  return {
    success: true,
    message: "Settings saved.",
    items,
    item: items[0],
  };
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