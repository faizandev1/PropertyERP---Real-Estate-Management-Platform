using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CookieConsentController : ControllerBase
{
    private readonly ICookieConsentService _cookieConsentService;

    public CookieConsentController(ICookieConsentService cookieConsentService)
    {
        _cookieConsentService = cookieConsentService;
    }

    [HttpPost("save")]
    [AllowAnonymous]
    public async Task<IActionResult> SaveConsent(CookieConsentRequest request)
    {
        Guid? userId = null;

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!string.IsNullOrWhiteSpace(userIdValue) && Guid.TryParse(userIdValue, out var parsedUserId))
        {
            userId = parsedUserId;
        }

        var ipAddress = HttpContext.Connection.RemoteIpAddress?.ToString();

        var result = await _cookieConsentService.SaveConsentAsync(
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

    [HttpGet("latest/{visitorId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLatestConsent(string visitorId)
    {
        var result = await _cookieConsentService.GetLatestConsentAsync(visitorId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpGet("recent")]
    [Authorize]
    public async Task<IActionResult> GetRecentConsents()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "admin")
        {
            return Forbid();
        }

        var result = await _cookieConsentService.GetRecentConsentsAsync();

        return Ok(result);
    }
}