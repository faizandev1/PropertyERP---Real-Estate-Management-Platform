using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly AppDbContext _dbContext;

    public NotificationService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<NotificationListResponse> GetMyNotificationsAsync(Guid userId)
    {
        var notifications = await _dbContext.Notifications
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.CreatedAt)
            .Take(50)
            .ToListAsync();

        var totalNotifications = await _dbContext.Notifications
            .CountAsync(x => x.UserId == userId);

        var unreadNotifications = await _dbContext.Notifications
            .CountAsync(x => x.UserId == userId && x.IsRead == false);

        return new NotificationListResponse
        {
            Success = true,
            Message = "Notifications loaded successfully.",
            TotalNotifications = totalNotifications,
            UnreadNotifications = unreadNotifications,
            Items = notifications
                .Select(MapToResponse)
                .ToList()
        };
    }

    public async Task<NotificationCountResponse> GetUnreadCountAsync(Guid userId)
    {
        var unreadCount = await _dbContext.Notifications
            .CountAsync(x =>
                x.UserId == userId &&
                x.IsRead == false);

        return new NotificationCountResponse
        {
            Success = true,
            Message = "Unread notification count loaded successfully.",
            UnreadCount = unreadCount
        };
    }

    public async Task<NotificationResponse> MarkReadAsync(Guid userId, Guid notificationId)
    {
        var notification = await _dbContext.Notifications
            .FirstOrDefaultAsync(x =>
                x.Id == notificationId &&
                x.UserId == userId);

        if (notification == null)
        {
            return new NotificationResponse
            {
                Success = false,
                Message = "Notification not found."
            };
        }

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        var response = MapToResponse(notification);
        response.Success = true;
        response.Message = "Notification marked as read successfully.";

        return response;
    }

    public async Task<NotificationListResponse> MarkAllReadAsync(Guid userId)
    {
        var unreadNotifications = await _dbContext.Notifications
            .Where(x =>
                x.UserId == userId &&
                x.IsRead == false)
            .ToListAsync();

        foreach (var notification in unreadNotifications)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
        }

        await _dbContext.SaveChangesAsync();

        return await GetMyNotificationsAsync(userId);
    }

    public async Task CreateNotificationAsync(
        Guid userId,
        string title,
        string message,
        string notificationType,
        Guid? relatedEntityId = null,
        string? relatedEntityType = null)
    {
        if (userId == Guid.Empty)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(message))
        {
            return;
        }

        var userExists = await _dbContext.Users
            .AnyAsync(x => x.Id == userId);

        if (!userExists)
        {
            return;
        }

        var notification = new Notification
        {
            UserId = userId,
            Title = title.Trim(),
            Message = message.Trim(),
            NotificationType = string.IsNullOrWhiteSpace(notificationType)
                ? "general"
                : notificationType.Trim().ToLower(),
            RelatedEntityId = relatedEntityId,
            RelatedEntityType = string.IsNullOrWhiteSpace(relatedEntityType)
                ? null
                : relatedEntityType.Trim().ToLower(),
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };

        await _dbContext.Notifications.AddAsync(notification);
        await _dbContext.SaveChangesAsync();
    }

    private static NotificationResponse MapToResponse(Notification notification)
    {
        return new NotificationResponse
        {
            Success = true,
            Message = "Notification loaded successfully.",
            NotificationId = notification.Id,
            UserId = notification.UserId,
            Title = notification.Title,
            NotificationMessage = notification.Message,
            NotificationType = notification.NotificationType,
            RelatedEntityId = notification.RelatedEntityId,
            RelatedEntityType = notification.RelatedEntityType,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt,
            ReadAt = notification.ReadAt
        };
    }
}