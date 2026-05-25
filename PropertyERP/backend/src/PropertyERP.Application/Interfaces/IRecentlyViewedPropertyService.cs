using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IRecentlyViewedPropertyService
{
    Task<RecentlyViewedPropertyResponse> AddRecentlyViewedAsync(
        Guid buyerUserId,
        RecentlyViewedPropertyRequest request
    );

    Task<List<RecentlyViewedPropertyResponse>> GetMyRecentAsync(Guid buyerUserId);
}