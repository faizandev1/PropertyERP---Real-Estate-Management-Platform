using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdminReportController : ControllerBase
{
    private readonly IAdminReportService _adminReportService;

    public AdminReportController(IAdminReportService adminReportService)
    {
        _adminReportService = adminReportService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminReportService.GetSummaryAsync();

        return Ok(result);
    }

    [HttpGet("charts")]
    public async Task<IActionResult> GetCharts()
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminReportService.GetChartsAsync();

        return Ok(result);
    }

    private bool IsAdmin()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        return role == "admin";
    }
}