using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface INotificationService
{
    Task<NotificationListResponse> GetMyNotificationsAsync(Guid userId);

    Task<NotificationCountResponse> GetUnreadCountAsync(Guid userId);

    Task<NotificationResponse> MarkReadAsync(Guid userId, Guid notificationId);

    Task<NotificationListResponse> MarkAllReadAsync(Guid userId);

    Task CreateNotificationAsync(
        Guid userId,
        string title,
        string message,
        string notificationType,
        Guid? relatedEntityId = null,
        string? relatedEntityType = null
    );
}