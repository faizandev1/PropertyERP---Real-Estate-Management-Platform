using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class VisitorEvent : BaseEntity
{
    public string VisitorId { get; set; } = string.Empty;

    public Guid? UserId { get; set; }

    public string EventType { get; set; } = string.Empty;
    // page_view, property_click, search, contact_click

    public string? PageUrl { get; set; }

    public Guid? PropertyId { get; set; }

    public string? IpAddress { get; set; }

    public string? DeviceInfo { get; set; }

    public string? ExtraData { get; set; }
}