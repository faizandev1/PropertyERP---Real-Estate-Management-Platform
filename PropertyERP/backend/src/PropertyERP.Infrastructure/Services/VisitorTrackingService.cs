using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class VisitorTrackingService : IVisitorTrackingService
{
    private readonly AppDbContext _dbContext;

    public VisitorTrackingService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<VisitorEventResponse> TrackEventAsync(
        Guid? userId,
        string? ipAddress,
        VisitorEventRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.VisitorId))
        {
            return new VisitorEventResponse
            {
                Success = false,
                Message = "Visitor ID is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.EventType))
        {
            return new VisitorEventResponse
            {
                Success = false,
                Message = "Event type is required."
            };
        }

        var eventType = request.EventType.Trim().ToLower();

        var allowedEvents = new[]
        {
            "page_view",
            "property_click",
            "search",
            "contact_click"
        };

        if (!allowedEvents.Contains(eventType))
        {
            return new VisitorEventResponse
            {
                Success = false,
                Message = "Invalid event type."
            };
        }

        var visitorEvent = new VisitorEvent
        {
            VisitorId = request.VisitorId.Trim(),
            UserId = userId,
            EventType = eventType,
            PageUrl = CleanText(request.PageUrl, 1000),
            PropertyId = request.PropertyId,
            IpAddress = CleanText(ipAddress, 100),
            DeviceInfo = CleanText(request.DeviceInfo, 10000),
            ExtraData = CleanText(request.ExtraData, 3000)
        };

        await _dbContext.VisitorEvents.AddAsync(visitorEvent);
        await _dbContext.SaveChangesAsync();

        return MapToResponse(visitorEvent, true, "Visitor event tracked successfully.");
    }

    public async Task<List<VisitorEventResponse>> GetRecentEventsAsync()
    {
        var events = await _dbContext.VisitorEvents
            .OrderByDescending(x => x.CreatedAt)
            .Take(100)
            .ToListAsync();

        return events
            .Select(x => MapToResponse(x, true, "Visitor event loaded successfully."))
            .ToList();
    }

    private static string? CleanText(string? value, int maxLength)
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

    private static VisitorEventResponse MapToResponse(
        VisitorEvent visitorEvent,
        bool success,
        string message)
    {
        return new VisitorEventResponse
        {
            Success = success,
            Message = message,
            EventId = visitorEvent.Id,
            VisitorId = visitorEvent.VisitorId,
            UserId = visitorEvent.UserId,
            EventType = visitorEvent.EventType,
            PageUrl = visitorEvent.PageUrl,
            PropertyId = visitorEvent.PropertyId,
            IpAddress = visitorEvent.IpAddress,
            DeviceInfo = visitorEvent.DeviceInfo,
            ExtraData = visitorEvent.ExtraData,
            CreatedAt = visitorEvent.CreatedAt
        };
    }
}