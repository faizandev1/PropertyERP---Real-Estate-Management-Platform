namespace PropertyERP.Application.DTOs;

public class PropertySearchRequest
{
    public string? ListingType { get; set; }

    public string? PropertyType { get; set; }

    public string? Muhalla { get; set; }

    public string? City { get; set; }

    public decimal? MinPrice { get; set; }

    public decimal? MaxPrice { get; set; }

    public decimal? MinArea { get; set; }

    public decimal? MaxArea { get; set; }

    public string? AreaUnit { get; set; }

    public decimal? NearLatitude { get; set; }

    public decimal? NearLongitude { get; set; }

    public decimal? RadiusKm { get; set; } = 5;

    public string? SortBy { get; set; }

    public int Page { get; set; } = 1;

    public int PageSize { get; set; } = 10;
}