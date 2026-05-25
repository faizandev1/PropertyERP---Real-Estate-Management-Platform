using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class Property : BaseEntity
{
    public Guid SellerProfileId { get; set; }

    public SellerProfile SellerProfile { get; set; } = null!;

    public string ListingType { get; set; } = string.Empty;
    // sell, rent

    public string PropertyType { get; set; } = string.Empty;
    // house, plot, shop, flat, room, upper portion, lower portion

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string? AddressText { get; set; }

    public decimal? Latitude { get; set; }

    public decimal? Longitude { get; set; }

    public decimal? Price { get; set; }

    public bool HidePrice { get; set; } = false;

    public decimal AreaValue { get; set; }

    public string AreaUnit { get; set; } = "marla";
    // sqft, sqyard, sqm, marla, kanal

    public int Bedrooms { get; set; } = 0;

    public int Washrooms { get; set; } = 0;

    public int Kitchens { get; set; } = 0;

    public int Lounges { get; set; } = 0;

    public int Garages { get; set; } = 0;

    public int Floors { get; set; } = 0;

    public string ApprovalStatus { get; set; } = "pending";
    // pending, approved, rejected

    public string LiveStatus { get; set; } = "inactive";
    // inactive, live, booked, deleted

    public bool IsBooked { get; set; } = false;

    public Guid? ReviewedByAdminId { get; set; }

    public DateTime? ReviewedAt { get; set; }

    public DateTime? PublishedAt { get; set; }
}