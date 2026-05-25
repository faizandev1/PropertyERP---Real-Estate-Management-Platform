using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IAdminReportService
{
    Task<AdminReportSummaryResponse> GetSummaryAsync();

    Task<AdminChartReportResponse> GetChartsAsync();
}