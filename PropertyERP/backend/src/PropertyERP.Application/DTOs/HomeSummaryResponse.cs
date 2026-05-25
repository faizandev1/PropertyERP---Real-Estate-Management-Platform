namespace PropertyERP.Application.DTOs;

public class HomeSummaryResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int TotalLiveProperties { get; set; }

    public int TotalForSaleProperties { get; set; }

    public int TotalForRentProperties { get; set; }

    public int TotalBookedProperties { get; set; }

    public List<PropertyResponse> LatestProperties { get; set; } = new();

    public List<PropertyResponse> FeaturedProperties { get; set; } = new();

    public List<HomeCountResponse> PropertyTypeCounts { get; set; } = new();

    public List<HomeCountResponse> CityCounts { get; set; } = new();
}

public class HomeCountResponse
{
    public string Name { get; set; } = string.Empty;

    public int Count { get; set; }
}