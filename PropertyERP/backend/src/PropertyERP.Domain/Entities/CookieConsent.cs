using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class CookieConsent : BaseEntity
{
    public string VisitorId { get; set; } = string.Empty;

    public Guid? UserId { get; set; }

    public bool NecessaryAllowed { get; set; } = true;

    public bool AnalyticsAllowed { get; set; } = false;

    public bool LocationAllowed { get; set; } = false;

    public string? IpAddress { get; set; }

    public string? DeviceInfo { get; set; }

    public DateTime ConsentedAt { get; set; } = DateTime.UtcNow;
}