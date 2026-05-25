using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RecentlyViewedPropertyController : ControllerBase
{
    private readonly IRecentlyViewedPropertyService _recentlyViewedPropertyService;

    public RecentlyViewedPropertyController(
        IRecentlyViewedPropertyService recentlyViewedPropertyService)
    {
        _recentlyViewedPropertyService = recentlyViewedPropertyService;
    }

    [HttpPost("add")]
    public async Task<IActionResult> AddRecentlyViewed(
        RecentlyViewedPropertyRequest request)
    {
        if (!IsBuyer())
        {
            return Forbid();
        }

        var buyerUserId = GetUserId();

        var result = await _recentlyViewedPropertyService.AddRecentlyViewedAsync(
            buyerUserId,
            request
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("my-recent")]
    public async Task<IActionResult> GetMyRecent()
    {
        if (!IsBuyer())
        {
            return Forbid();
        }

        var buyerUserId = GetUserId();

        var result = await _recentlyViewedPropertyService.GetMyRecentAsync(buyerUserId);

        return Ok(result);
    }

    private bool IsBuyer()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        return role == "buyer";
    }

    private Guid GetUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(userIdValue!);
    }
}