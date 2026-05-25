using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface ISellerDashboardService
{
    Task<SellerDashboardSummaryResponse> GetSummaryAsync(Guid sellerUserId);
}