namespace PropertyERP.Application.DTOs;

public class AdminPropertyDetailResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid PropertyId { get; set; }

    public Guid SellerProfileId { get; set; }

    public string SellerName { get; set; } = string.Empty;

    public string ListingType { get; set; } = string.Empty;

    public string PropertyType { get; set; } = string.Empty;

    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string? AddressText { get; set; }

    public decimal? Latitude { get; set; }

    public decimal? Longitude { get; set; }

    public decimal? Price { get; set; }

    public bool HidePrice { get; set; }

    public decimal AreaValue { get; set; }

    public string AreaUnit { get; set; } = string.Empty;

    public int Bedrooms { get; set; }

    public int Washrooms { get; set; }

    public int Kitchens { get; set; }

    public int Lounges { get; set; }

    public int Garages { get; set; }

    public int Floors { get; set; }

    public string ApprovalStatus { get; set; } = string.Empty;

    public string LiveStatus { get; set; } = string.Empty;

    public bool IsBooked { get; set; }

    public string? WhatsappNumber { get; set; }

    public string? PhoneNumber { get; set; }

    public List<PropertyMediaResponse> Media { get; set; } = new();

    public DateTime CreatedAt { get; set; }
}