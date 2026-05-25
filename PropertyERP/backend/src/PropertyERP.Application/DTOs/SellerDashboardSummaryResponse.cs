namespace PropertyERP.Application.DTOs;

public class SellerDashboardSummaryResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid SellerProfileId { get; set; }

    public int TotalProperties { get; set; }

    public int PendingProperties { get; set; }

    public int ApprovedProperties { get; set; }

    public int RejectedProperties { get; set; }

    public int LiveProperties { get; set; }

    public int InactiveProperties { get; set; }

    public int DeletedProperties { get; set; }

    public int BookedProperties { get; set; }

    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }

    public List<PropertyResponse> LatestProperties { get; set; } = new();

    public List<PropertyInquiryResponse> LatestInquiries { get; set; } = new();
}