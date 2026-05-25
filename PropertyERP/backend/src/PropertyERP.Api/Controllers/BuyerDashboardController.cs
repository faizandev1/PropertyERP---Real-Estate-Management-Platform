using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BuyerDashboardController : ControllerBase
{
    private readonly IBuyerDashboardService _buyerDashboardService;

    public BuyerDashboardController(IBuyerDashboardService buyerDashboardService)
    {
        _buyerDashboardService = buyerDashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        if (!IsBuyer())
        {
            return Forbid();
        }

        var buyerUserId = GetUserId();

        var result = await _buyerDashboardService.GetSummaryAsync(buyerUserId);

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