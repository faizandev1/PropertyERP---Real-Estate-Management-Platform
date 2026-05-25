using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class AdminReportService : IAdminReportService
{
    private readonly AppDbContext _dbContext;

    public AdminReportService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<AdminReportSummaryResponse> GetSummaryAsync()
    {
        var todayStart = DateTime.UtcNow.Date;
        var tomorrowStart = todayStart.AddDays(1);

        var last7DaysStart = todayStart.AddDays(-6);
        var last30DaysStart = todayStart.AddDays(-29);

        return new AdminReportSummaryResponse
        {
            Success = true,
            Message = "Admin report summary loaded successfully.",

            Today = await BuildPeriodReportAsync(todayStart, tomorrowStart),
            Last7Days = await BuildPeriodReportAsync(last7DaysStart, tomorrowStart),
            Last30Days = await BuildPeriodReportAsync(last30DaysStart, tomorrowStart),

            Users = new AdminUserReportResponse
            {
                TotalUsers = await _dbContext.Users.CountAsync(),
                Buyers = await _dbContext.Users.CountAsync(x => x.AccountType == "buyer"),
                Sellers = await _dbContext.Users.CountAsync(x => x.AccountType == "seller"),
                Admins = await _dbContext.Users.CountAsync(x => x.AccountType == "admin"),
                ActiveUsers = await _dbContext.Users.CountAsync(x => x.Status == "active"),
                BlockedUsers = await _dbContext.Users.CountAsync(x => x.Status == "blocked")
            },

            Sellers = new AdminSellerReportResponse
            {
                TotalSellerProfiles = await _dbContext.SellerProfiles.CountAsync(),
                PendingSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "pending"),
                ApprovedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "approved"),
                RejectedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "rejected"),
                BlockedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "blocked")
            },

            Properties = new AdminPropertyReportResponse
            {
                TotalProperties = await _dbContext.Properties.CountAsync(),
                PendingProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "pending"),
                ApprovedProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "approved"),
                RejectedProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "rejected"),
                DeletedProperties = await _dbContext.Properties.CountAsync(x =>
                    x.ApprovalStatus == "deleted" ||
                    x.LiveStatus == "deleted"),
                LiveProperties = await _dbContext.Properties.CountAsync(x =>
                    x.LiveStatus == "live" &&
                    x.IsBooked == false),
                InactiveProperties = await _dbContext.Properties.CountAsync(x => x.LiveStatus == "inactive"),
                BookedProperties = await _dbContext.Properties.CountAsync(x =>
                    x.IsBooked == true ||
                    x.LiveStatus == "booked"),
                SellProperties = await _dbContext.Properties.CountAsync(x => x.ListingType == "sell"),
                RentProperties = await _dbContext.Properties.CountAsync(x => x.ListingType == "rent")
            },

            Inquiries = new AdminInquiryReportResponse
            {
                TotalInquiries = await _dbContext.PropertyInquiries.CountAsync(),
                NewInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "new"),
                ContactedInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "contacted"),
                ClosedInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "closed")
            },

            Visitors = new AdminVisitorReportResponse
            {
                TotalVisitorEvents = await _dbContext.VisitorEvents.CountAsync(),
                PageViews = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "page_view"),
                PropertyClicks = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "property_click"),
                ContactClicks = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "contact_click"),
                SearchEvents = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "search")
            }
        };
    }

    public async Task<AdminChartReportResponse> GetChartsAsync()
    {
        var startDate = DateTime.UtcNow.Date.AddDays(-29);
        var endDate = DateTime.UtcNow.Date.AddDays(1);

        return new AdminChartReportResponse
        {
            Success = true,
            Message = "Admin chart report loaded successfully.",

            DailyUsers = await BuildDailyUsersChartAsync(startDate, endDate),
            DailyProperties = await BuildDailyPropertiesChartAsync(startDate, endDate),
            DailyInquiries = await BuildDailyInquiriesChartAsync(startDate, endDate),
            DailyVisitorEvents = await BuildDailyVisitorEventsChartAsync(startDate, endDate),

            PropertyTypeCounts = await _dbContext.Properties
                .GroupBy(x => x.PropertyType)
                .Select(x => new AdminNameCountChartItemResponse
                {
                    Name = x.Key,
                    Count = x.Count()
                })
                .OrderByDescending(x => x.Count)
                .ToListAsync(),

            CityCounts = await _dbContext.Properties
                .GroupBy(x => x.City)
                .Select(x => new AdminNameCountChartItemResponse
                {
                    Name = x.Key,
                    Count = x.Count()
                })
                .OrderByDescending(x => x.Count)
                .ToListAsync(),

            SellerStatusCounts = await _dbContext.SellerProfiles
                .GroupBy(x => x.VerificationStatus)
                .Select(x => new AdminNameCountChartItemResponse
                {
                    Name = x.Key,
                    Count = x.Count()
                })
                .OrderByDescending(x => x.Count)
                .ToListAsync(),

            PropertyStatusCounts = await _dbContext.Properties
                .GroupBy(x => x.ApprovalStatus)
                .Select(x => new AdminNameCountChartItemResponse
                {
                    Name = x.Key,
                    Count = x.Count()
                })
                .OrderByDescending(x => x.Count)
                .ToListAsync()
        };
    }

    private async Task<AdminReportPeriodResponse> BuildPeriodReportAsync(
        DateTime startDate,
        DateTime endDate)
    {
        return new AdminReportPeriodResponse
        {
            NewUsers = await _dbContext.Users.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate),

            NewProperties = await _dbContext.Properties.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate),

            NewInquiries = await _dbContext.PropertyInquiries.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate),

            VisitorEvents = await _dbContext.VisitorEvents.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate),

            PageViews = await _dbContext.VisitorEvents.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate &&
                x.EventType == "page_view"),

            PropertyClicks = await _dbContext.VisitorEvents.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate &&
                x.EventType == "property_click"),

            ContactClicks = await _dbContext.VisitorEvents.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate &&
                x.EventType == "contact_click"),

            SearchEvents = await _dbContext.VisitorEvents.CountAsync(x =>
                x.CreatedAt >= startDate &&
                x.CreatedAt < endDate &&
                x.EventType == "search")
        };
    }

    private async Task<List<AdminDailyChartItemResponse>> BuildDailyUsersChartAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var rawData = await _dbContext.Users
            .Where(x => x.CreatedAt >= startDate && x.CreatedAt < endDate)
            .GroupBy(x => x.CreatedAt.Date)
            .Select(x => new
            {
                Date = x.Key,
                Count = x.Count()
            })
            .ToListAsync();

        return BuildFullDailyChart(startDate, 30, rawData);
    }

    private async Task<List<AdminDailyChartItemResponse>> BuildDailyPropertiesChartAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var rawData = await _dbContext.Properties
            .Where(x => x.CreatedAt >= startDate && x.CreatedAt < endDate)
            .GroupBy(x => x.CreatedAt.Date)
            .Select(x => new
            {
                Date = x.Key,
                Count = x.Count()
            })
            .ToListAsync();

        return BuildFullDailyChart(startDate, 30, rawData);
    }

    private async Task<List<AdminDailyChartItemResponse>> BuildDailyInquiriesChartAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var rawData = await _dbContext.PropertyInquiries
            .Where(x => x.CreatedAt >= startDate && x.CreatedAt < endDate)
            .GroupBy(x => x.CreatedAt.Date)
            .Select(x => new
            {
                Date = x.Key,
                Count = x.Count()
            })
            .ToListAsync();

        return BuildFullDailyChart(startDate, 30, rawData);
    }

    private async Task<List<AdminDailyChartItemResponse>> BuildDailyVisitorEventsChartAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var rawData = await _dbContext.VisitorEvents
            .Where(x => x.CreatedAt >= startDate && x.CreatedAt < endDate)
            .GroupBy(x => x.CreatedAt.Date)
            .Select(x => new
            {
                Date = x.Key,
                Count = x.Count()
            })
            .ToListAsync();

        return BuildFullDailyChart(startDate, 30, rawData);
    }

    private static List<AdminDailyChartItemResponse> BuildFullDailyChart(
        DateTime startDate,
        int days,
        IEnumerable<dynamic> rawData)
    {
        var result = new List<AdminDailyChartItemResponse>();

        for (var i = 0; i < days; i++)
        {
            var date = startDate.AddDays(i).Date;

            var count = rawData
                .Where(x => x.Date == date)
                .Select(x => (int)x.Count)
                .FirstOrDefault();

            result.Add(new AdminDailyChartItemResponse
            {
                Date = date.ToString("yyyy-MM-dd"),
                Count = count
            });
        }

        return result;
    }
}