namespace PropertyERP.Application.DTOs;

public class AdminChartReportResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public List<AdminDailyChartItemResponse> DailyUsers { get; set; } = new();

    public List<AdminDailyChartItemResponse> DailyProperties { get; set; } = new();

    public List<AdminDailyChartItemResponse> DailyInquiries { get; set; } = new();

    public List<AdminDailyChartItemResponse> DailyVisitorEvents { get; set; } = new();

    public List<AdminNameCountChartItemResponse> PropertyTypeCounts { get; set; } = new();

    public List<AdminNameCountChartItemResponse> CityCounts { get; set; } = new();

    public List<AdminNameCountChartItemResponse> SellerStatusCounts { get; set; } = new();

    public List<AdminNameCountChartItemResponse> PropertyStatusCounts { get; set; } = new();
}

public class AdminDailyChartItemResponse
{
    public string Date { get; set; } = string.Empty;

    public int Count { get; set; }
}

public class AdminNameCountChartItemResponse
{
    public string Name { get; set; } = string.Empty;

    public int Count { get; set; }
}