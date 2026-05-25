namespace PropertyERP.Application.DTOs;

public class NotificationCountResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int UnreadCount { get; set; }
}