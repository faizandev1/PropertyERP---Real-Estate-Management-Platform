namespace PropertyERP.Application.DTOs;

public class PropertyFilterOptionsResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public List<string> Cities { get; set; } = new();

    public List<string> Muhallas { get; set; } = new();

    public List<string> PropertyTypes { get; set; } = new();

    public List<string> AreaUnits { get; set; } = new();

    public List<string> ListingTypes { get; set; } = new();

    public decimal? MinPrice { get; set; }

    public decimal? MaxPrice { get; set; }

    public decimal? MinArea { get; set; }

    public decimal? MaxArea { get; set; }
}