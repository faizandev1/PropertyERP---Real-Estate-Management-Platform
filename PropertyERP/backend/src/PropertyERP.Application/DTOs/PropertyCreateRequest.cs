namespace PropertyERP.Application.DTOs;

public class PropertyCreateRequest
{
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

    public int Bedrooms { get; set; } = 0;

    public int Washrooms { get; set; } = 0;

    public int Kitchens { get; set; } = 0;

    public int Lounges { get; set; } = 0;

    public int Garages { get; set; } = 0;

    public int Floors { get; set; } = 0;

    public string? WhatsappNumber { get; set; }

    public string? PhoneNumber { get; set; }
}