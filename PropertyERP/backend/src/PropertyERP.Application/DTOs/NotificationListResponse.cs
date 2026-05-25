namespace PropertyERP.Application.DTOs;

public class NotificationListResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int TotalNotifications { get; set; }

    public int UnreadNotifications { get; set; }

    public List<NotificationResponse> Items { get; set; } = new();
}