using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SellerController : ControllerBase
{
    private readonly ISellerService _sellerService;

    public SellerController(ISellerService sellerService)
    {
        _sellerService = sellerService;
    }

    [HttpGet("dashboard-stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "seller")
        {
            return Forbid();
        }

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var sellerUserId = Guid.Parse(userIdValue);

        var result = await _sellerService.GetDashboardStatsAsync(sellerUserId);

        return Ok(result);
    }

    [HttpPost("profile")]
    public async Task<IActionResult> CreateProfile(SellerRegisterRequest request)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "seller")
        {
            return Forbid();
        }

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _sellerService.CreateSellerProfileAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("my-profile")]
    public async Task<IActionResult> GetMyProfile()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "seller")
        {
            return Forbid();
        }

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _sellerService.GetMySellerProfileAsync(userId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPut("my-profile")]
    public async Task<IActionResult> UpdateMyProfile(SellerProfileUpdateRequest request)
    {
        var role = User.FindFirstValue(ClaimTypes.Role);

        if (role != "seller")
        {
            return Forbid();
        }

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _sellerService.UpdateSellerProfileAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}