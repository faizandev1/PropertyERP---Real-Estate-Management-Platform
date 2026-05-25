namespace PropertyERP.Application.DTOs;

public class SellerDashboardStatsResponse
{
    public int TotalProperties { get; set; }

    public int PendingProperties { get; set; }

    public int ApprovedProperties { get; set; }

    public int RejectedProperties { get; set; }

    public int DeletedProperties { get; set; }

    public int LiveProperties { get; set; }

    public int InactiveProperties { get; set; }

    public int BookedProperties { get; set; }

    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }
}