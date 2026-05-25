namespace PropertyERP.Application.DTOs;

public class VisitorEventResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid? EventId { get; set; }

    public string VisitorId { get; set; } = string.Empty;

    public Guid? UserId { get; set; }

    public string EventType { get; set; } = string.Empty;

    public string? PageUrl { get; set; }

    public Guid? PropertyId { get; set; }

    public string? IpAddress { get; set; }

    public string? DeviceInfo { get; set; }

    public string? ExtraData { get; set; }

    public DateTime CreatedAt { get; set; }
}