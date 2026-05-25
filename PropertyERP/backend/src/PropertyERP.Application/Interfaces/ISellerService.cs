using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface ISellerService
{
    Task<SellerProfileResponse> CreateSellerProfileAsync(
        Guid userId,
        SellerRegisterRequest request
    );

    Task<SellerProfileResponse> GetMySellerProfileAsync(Guid userId);

    Task<SellerProfileResponse> UpdateSellerProfileAsync(
        Guid userId,
        SellerProfileUpdateRequest request
    );

    Task<SellerDashboardStatsResponse> GetDashboardStatsAsync(Guid sellerUserId);
}