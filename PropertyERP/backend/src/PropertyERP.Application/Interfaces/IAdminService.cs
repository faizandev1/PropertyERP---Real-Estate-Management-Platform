using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IAdminService
{
    Task<AdminDashboardStatsResponse> GetDashboardStatsAsync();

    Task<List<AdminUserResponse>> GetUsersAsync(string? accountType);

    Task<AdminUserResponse> BlockUserAsync(Guid userId);

    Task<AdminUserResponse> UnblockUserAsync(Guid userId);

    Task<List<AdminSellerResponse>> GetSellersAsync(string? verificationStatus);

    Task<List<AdminSellerResponse>> GetPendingSellersAsync();

    Task<AdminSellerResponse> GetSellerDetailAsync(Guid sellerProfileId);

    Task<AdminSellerResponse> ApproveSellerAsync(Guid adminUserId, AdminSellerActionRequest request);

    Task<AdminSellerResponse> RejectSellerAsync(Guid adminUserId, AdminSellerActionRequest request);

    Task<AdminSellerResponse> BlockSellerAsync(Guid adminUserId, AdminSellerActionRequest request);

    Task<List<AdminPropertyResponse>> GetPropertiesAsync(
        string? approvalStatus,
        string? liveStatus,
        Guid? sellerProfileId,
        string? city,
        string? muhalla,
        string? propertyType
    );

    Task<AdminPropertyDetailResponse> GetPropertyDetailAsync(Guid propertyId);

    Task<List<AdminPropertyResponse>> GetPendingPropertiesAsync();

    Task<AdminPropertyResponse> ApprovePropertyAsync(Guid adminUserId, AdminPropertyActionRequest request);

    Task<AdminPropertyResponse> RejectPropertyAsync(Guid adminUserId, AdminPropertyActionRequest request);

    Task<AdminPropertyResponse> RestorePropertyAsync(Guid adminUserId, AdminPropertyActionRequest request);

    Task<AdminPropertyResponse> PermanentDeletePropertyAsync(
        AdminPropertyDeleteRequest request,
        string webRootPath
    );
}