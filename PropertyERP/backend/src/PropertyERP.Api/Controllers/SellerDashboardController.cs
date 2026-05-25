using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SellerDashboardController : ControllerBase
{
    private readonly ISellerDashboardService _sellerDashboardService;

    public SellerDashboardController(ISellerDashboardService sellerDashboardService)
    {
        _sellerDashboardService = sellerDashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        if (!IsSeller())
        {
            return Forbid();
        }

        var sellerUserId = GetUserId();

        var result = await _sellerDashboardService.GetSummaryAsync(sellerUserId);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    private bool IsSeller()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        return role == "seller";
    }

    private Guid GetUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(userIdValue!);
    }
}