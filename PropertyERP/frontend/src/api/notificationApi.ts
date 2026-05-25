import { apiClient } from "./apiClient";

export type NotificationItem = {
  notificationId: string;
  userId: string;
  title: string;
  notificationMessage: string;
  notificationType: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
};

export type NotificationListResponse = {
  success: boolean;
  message: string;
  totalNotifications: number;
  unreadNotifications: number;
  items: NotificationItem[];
};

export type NotificationCountResponse = {
  success: boolean;
  message: string;
  unreadCount: number;
};

export const getMyNotifications =
  async (): Promise<NotificationListResponse> => {
    const response = await apiClient.get<NotificationListResponse>(
      "/api/Notification/my"
    );

    return response.data;
  };

export const getUnreadNotificationCount =
  async (): Promise<NotificationCountResponse> => {
    const response = await apiClient.get<NotificationCountResponse>(
      "/api/Notification/unread-count"
    );

    return response.data;
  };

export const markNotificationRead = async (
  notificationId: string
): Promise<NotificationItem> => {
  const response = await apiClient.post<NotificationItem>(
    `/api/Notification/mark-read/${notificationId}`
  );

  return response.data;
};

export const markAllNotificationsRead =
  async (): Promise<NotificationListResponse> => {
    const response = await apiClient.post<NotificationListResponse>(
      "/api/Notification/mark-all-read"
    );

    return response.data;
  };