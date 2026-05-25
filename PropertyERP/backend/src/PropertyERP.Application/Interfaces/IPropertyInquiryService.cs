using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IPropertyInquiryService
{
    Task<PropertyInquiryResponse> CreateInquiryAsync(
        Guid? buyerUserId,
        PropertyInquiryRequest request
    );

    Task<BuyerDashboardStatsResponse> GetBuyerDashboardStatsAsync(Guid buyerUserId);

    Task<List<PropertyInquiryResponse>> GetMyBuyerInquiriesAsync(
        Guid buyerUserId,
        string? status
    );

    Task<List<PropertyInquiryResponse>> GetMySellerInquiriesAsync(
        Guid sellerUserId,
        string? status
    );

    Task<List<PropertyInquiryResponse>> GetAllInquiriesAsync(string? status);

    Task<PropertyInquiryResponse> GetInquiryDetailAsync(
        Guid userId,
        string role,
        Guid inquiryId
    );

    Task<PropertyInquiryResponse> MarkInquiryStatusAsync(
        Guid userId,
        string role,
        Guid inquiryId,
        string status
    );
}