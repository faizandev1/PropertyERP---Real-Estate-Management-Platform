using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TrackingController : ControllerBase
{
    private readonly IVisitorTrackingService _trackingService;

    public TrackingController(IVisitorTrackingService trackingService)
    {
        _trackingService = trackingService;
    }

    [HttpPost("event")]
    [AllowAnonymous]
    public async Task<IActionResult> TrackEvent(VisitorEventRequest request)
    {
        Guid? userId = null;

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!string.IsNullOrWhiteSpace(userIdValue) && Guid.TryParse(userIdValue, out var parsedUserId))
        {
            userId = parsedUserId;
        }

        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();

        var result = await _trackingService.TrackEventAsync(
            userId,
            ipAddress,
            request
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("recent")]
    [Authorize]
    public async Task<IActionResult> GetRecentEvents()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "admin")
        {
            return Forbid();
        }

        var result = await _trackingService.GetRecentEventsAsync();

        return Ok(result);
    }
}