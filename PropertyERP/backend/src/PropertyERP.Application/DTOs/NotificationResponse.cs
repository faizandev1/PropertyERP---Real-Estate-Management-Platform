namespace PropertyERP.Application.DTOs;

public class NotificationResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid NotificationId { get; set; }

    public Guid UserId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string NotificationMessage { get; set; } = string.Empty;

    public string NotificationType { get; set; } = string.Empty;

    public Guid? RelatedEntityId { get; set; }

    public string? RelatedEntityType { get; set; }

    public bool IsRead { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? ReadAt { get; set; }
}