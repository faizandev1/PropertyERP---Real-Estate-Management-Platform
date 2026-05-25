namespace PropertyERP.Application.DTOs;

public class CookieConsentRequest
{
    public string VisitorId { get; set; } = string.Empty;

    public bool NecessaryAllowed { get; set; } = true;

    public bool AnalyticsAllowed { get; set; } = false;

    public bool LocationAllowed { get; set; } = false;

    public string? DeviceInfo { get; set; }
}