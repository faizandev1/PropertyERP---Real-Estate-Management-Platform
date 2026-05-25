namespace PropertyERP.Application.DTOs;

public class AdminDashboardStatsResponse
{
    public int TotalUsers { get; set; }

    public int TotalBuyers { get; set; }

    public int TotalSellers { get; set; }

    public int TodayUsers { get; set; }

    public int PendingSellers { get; set; }

    public int ApprovedSellers { get; set; }

    public int RejectedSellers { get; set; }

    public int BlockedSellers { get; set; }

    public int TotalProperties { get; set; }

    public int PendingProperties { get; set; }

    public int ApprovedProperties { get; set; }

    public int RejectedProperties { get; set; }

    public int DeletedProperties { get; set; }

    public int LiveProperties { get; set; }

    public int InactiveProperties { get; set; }

    public int BookedProperties { get; set; }

    public int TodayProperties { get; set; }

    public int TotalVisitorEvents { get; set; }

    public int PageViews { get; set; }

    public int PropertyClicks { get; set; }

    public int SearchEvents { get; set; }

    public int ContactClicks { get; set; }

    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }

    public int TodayInquiries { get; set; }

    public List<AdminLatestUserResponse> LatestUsers { get; set; } = new();

    public List<AdminLatestSellerResponse> LatestSellers { get; set; } = new();

    public List<PropertyResponse> LatestProperties { get; set; } = new();

    public List<PropertyInquiryResponse> LatestInquiries { get; set; } = new();
}

public class AdminLatestUserResponse
{
    public Guid UserId { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string Phone { get; set; } = string.Empty;

    public string AccountType { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}

public class AdminLatestSellerResponse
{
    public Guid SellerProfileId { get; set; }

    public Guid UserId { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string CnicNumber { get; set; } = string.Empty;

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string VerificationStatus { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}