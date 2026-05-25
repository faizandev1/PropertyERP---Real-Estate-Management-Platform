namespace PropertyERP.Application.DTOs;

public class AdminReportSummaryResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public AdminReportPeriodResponse Today { get; set; } = new();

    public AdminReportPeriodResponse Last7Days { get; set; } = new();

    public AdminReportPeriodResponse Last30Days { get; set; } = new();

    public AdminUserReportResponse Users { get; set; } = new();

    public AdminSellerReportResponse Sellers { get; set; } = new();

    public AdminPropertyReportResponse Properties { get; set; } = new();

    public AdminInquiryReportResponse Inquiries { get; set; } = new();

    public AdminVisitorReportResponse Visitors { get; set; } = new();
}

public class AdminReportPeriodResponse
{
    public int NewUsers { get; set; }

    public int NewProperties { get; set; }

    public int NewInquiries { get; set; }

    public int VisitorEvents { get; set; }

    public int PageViews { get; set; }

    public int PropertyClicks { get; set; }

    public int ContactClicks { get; set; }

    public int SearchEvents { get; set; }
}

public class AdminUserReportResponse
{
    public int TotalUsers { get; set; }

    public int Buyers { get; set; }

    public int Sellers { get; set; }

    public int Admins { get; set; }

    public int ActiveUsers { get; set; }

    public int BlockedUsers { get; set; }
}

public class AdminSellerReportResponse
{
    public int TotalSellerProfiles { get; set; }

    public int PendingSellers { get; set; }

    public int ApprovedSellers { get; set; }

    public int RejectedSellers { get; set; }

    public int BlockedSellers { get; set; }
}

public class AdminPropertyReportResponse
{
    public int TotalProperties { get; set; }

    public int PendingProperties { get; set; }

    public int ApprovedProperties { get; set; }

    public int RejectedProperties { get; set; }

    public int DeletedProperties { get; set; }

    public int LiveProperties { get; set; }

    public int InactiveProperties { get; set; }

    public int BookedProperties { get; set; }

    public int SellProperties { get; set; }

    public int RentProperties { get; set; }
}

public class AdminInquiryReportResponse
{
    public int TotalInquiries { get; set; }

    public int NewInquiries { get; set; }

    public int ContactedInquiries { get; set; }

    public int ClosedInquiries { get; set; }
}

public class AdminVisitorReportResponse
{
    public int TotalVisitorEvents { get; set; }

    public int PageViews { get; set; }

    public int PropertyClicks { get; set; }

    public int ContactClicks { get; set; }

    public int SearchEvents { get; set; }
}