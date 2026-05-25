using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class CookieConsentService : ICookieConsentService
{
    private readonly AppDbContext _dbContext;

    public CookieConsentService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<CookieConsentResponse> SaveConsentAsync(
        Guid? userId,
        string? ipAddress,
        CookieConsentRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.VisitorId))
        {
            return new CookieConsentResponse
            {
                Success = false,
                Message = "Visitor ID is required."
            };
        }

        var consent = new CookieConsent
        {
            VisitorId = request.VisitorId.Trim(),
            UserId = userId,
            NecessaryAllowed = true,
            AnalyticsAllowed = request.AnalyticsAllowed,
            LocationAllowed = request.LocationAllowed,
            IpAddress = CleanShortText(ipAddress, 100),
            DeviceInfo = CleanLongText(request.DeviceInfo, 10000),
            ConsentedAt = DateTime.UtcNow
        };

        await _dbContext.CookieConsents.AddAsync(consent);
        await _dbContext.SaveChangesAsync();

        return MapToResponse(consent, true, "Cookie consent saved successfully.");
    }

    public async Task<CookieConsentResponse> GetLatestConsentAsync(string visitorId)
    {
        if (string.IsNullOrWhiteSpace(visitorId))
        {
            return new CookieConsentResponse
            {
                Success = false,
                Message = "Visitor ID is required."
            };
        }

        var consent = await _dbContext.CookieConsents
            .Where(x => x.VisitorId == visitorId.Trim())
            .OrderByDescending(x => x.ConsentedAt)
            .FirstOrDefaultAsync();

        if (consent == null)
        {
            return new CookieConsentResponse
            {
                Success = false,
                Message = "Cookie consent not found."
            };
        }

        return MapToResponse(consent, true, "Cookie consent loaded successfully.");
    }

    public async Task<List<CookieConsentResponse>> GetRecentConsentsAsync()
    {
        var consents = await _dbContext.CookieConsents
            .OrderByDescending(x => x.ConsentedAt)
            .Take(100)
            .ToListAsync();

        return consents
            .Select(x => MapToResponse(x, true, "Cookie consent loaded successfully."))
            .ToList();
    }

    private static string? CleanShortText(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var cleaned = value.Trim();

        return cleaned.Length <= maxLength
            ? cleaned
            : cleaned[..maxLength];
    }

    private static string? CleanLongText(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var cleaned = value.Trim();

        return cleaned.Length <= maxLength
            ? cleaned
            : cleaned[..maxLength];
    }

    private static CookieConsentResponse MapToResponse(
        CookieConsent consent,
        bool success,
        string message)
    {
        return new CookieConsentResponse
        {
            Success = success,
            Message = message,
            ConsentId = consent.Id,
            VisitorId = consent.VisitorId,
            UserId = consent.UserId,
            NecessaryAllowed = consent.NecessaryAllowed,
            AnalyticsAllowed = consent.AnalyticsAllowed,
            LocationAllowed = consent.LocationAllowed,
            IpAddress = consent.IpAddress,
            DeviceInfo = consent.DeviceInfo,
            ConsentedAt = consent.ConsentedAt
        };
    }
}