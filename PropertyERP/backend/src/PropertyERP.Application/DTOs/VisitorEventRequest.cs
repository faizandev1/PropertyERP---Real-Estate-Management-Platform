namespace PropertyERP.Application.DTOs;

public class VisitorEventRequest
{
    public string VisitorId { get; set; } = string.Empty;

    public string EventType { get; set; } = string.Empty;
    // page_view, property_click, search, contact_click

    public string? PageUrl { get; set; }

    public Guid? PropertyId { get; set; }

    public string? DeviceInfo { get; set; }

    public string? ExtraData { get; set; }
}