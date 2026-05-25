using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface ICookieConsentService
{
    Task<CookieConsentResponse> SaveConsentAsync(
        Guid? userId,
        string? ipAddress,
        CookieConsentRequest request
    );

    Task<CookieConsentResponse> GetLatestConsentAsync(string visitorId);

    Task<List<CookieConsentResponse>> GetRecentConsentsAsync();
}