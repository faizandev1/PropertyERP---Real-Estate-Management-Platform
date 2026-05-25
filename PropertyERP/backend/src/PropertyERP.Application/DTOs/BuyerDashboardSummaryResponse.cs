namespace PropertyERP.Application.DTOs;

public class BuyerDashboardSummaryResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }

    public int TotalFavoriteProperties { get; set; }

    public int TotalRecentlyViewedProperties { get; set; }

    public List<FavoritePropertyResponse> LatestFavoriteProperties { get; set; } = new();

    public List<RecentlyViewedPropertyResponse> LatestRecentlyViewedProperties { get; set; } = new();
}