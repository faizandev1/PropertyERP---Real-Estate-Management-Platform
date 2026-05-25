namespace PropertyERP.Application.DTOs;

public class RecentlyViewedPropertyResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid RecentlyViewedPropertyId { get; set; }

    public Guid BuyerUserId { get; set; }

    public Guid PropertyId { get; set; }

    public PropertyResponse? Property { get; set; }

    public DateTime ViewedAt { get; set; }
}