namespace PropertyERP.Application.DTOs;

public class BuyerDashboardStatsResponse
{
    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }
}