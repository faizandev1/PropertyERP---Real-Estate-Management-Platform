using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IVisitorTrackingService
{
    Task<VisitorEventResponse> TrackEventAsync(
        Guid? userId,
        string? ipAddress,
        VisitorEventRequest request
    );

    Task<List<VisitorEventResponse>> GetRecentEventsAsync();
}