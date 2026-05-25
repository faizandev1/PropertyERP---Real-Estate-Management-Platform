using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IBuyerDashboardService
{
    Task<BuyerDashboardSummaryResponse> GetSummaryAsync(Guid buyerUserId);
}