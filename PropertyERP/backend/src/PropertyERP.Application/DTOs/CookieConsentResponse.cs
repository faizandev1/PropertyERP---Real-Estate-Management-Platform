namespace PropertyERP.Application.DTOs;

public class CookieConsentResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid? ConsentId { get; set; }

    public string VisitorId { get; set; } = string.Empty;

    public Guid? UserId { get; set; }

    public bool NecessaryAllowed { get; set; }

    public bool AnalyticsAllowed { get; set; }

    public bool LocationAllowed { get; set; }

    public string? IpAddress { get; set; }

    public string? DeviceInfo { get; set; }

    public DateTime ConsentedAt { get; set; }
}