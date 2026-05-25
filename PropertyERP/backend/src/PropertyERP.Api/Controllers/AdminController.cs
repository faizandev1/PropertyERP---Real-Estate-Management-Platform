using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;
    private readonly IWebHostEnvironment _environment;

    public AdminController(
        IAdminService adminService,
        IWebHostEnvironment environment)
    {
        _adminService = adminService;
        _environment = environment;
    }

    [HttpGet("dashboard-stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetDashboardStatsAsync();

        return Ok(result);
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] string? accountType)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetUsersAsync(accountType);

        return Ok(result);
    }

    [HttpPost("block-user/{userId}")]
    public async Task<IActionResult> BlockUser(Guid userId)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.BlockUserAsync(userId);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("unblock-user/{userId}")]
    public async Task<IActionResult> UnblockUser(Guid userId)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.UnblockUserAsync(userId);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("sellers")]
    public async Task<IActionResult> GetSellers([FromQuery] string? verificationStatus)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetSellersAsync(verificationStatus);

        return Ok(result);
    }

    [HttpGet("pending-sellers")]
    public async Task<IActionResult> GetPendingSellers()
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetPendingSellersAsync();

        return Ok(result);
    }

    [HttpGet("sellers/{sellerProfileId}")]
    public async Task<IActionResult> GetSellerDetail(Guid sellerProfileId)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetSellerDetailAsync(sellerProfileId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPost("approve-seller")]
    public async Task<IActionResult> ApproveSeller(AdminSellerActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.ApproveSellerAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("reject-seller")]
    public async Task<IActionResult> RejectSeller(AdminSellerActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.RejectSellerAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("block-seller")]
    public async Task<IActionResult> BlockSeller(AdminSellerActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.BlockSellerAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("properties")]
    public async Task<IActionResult> GetProperties(
        [FromQuery] string? approvalStatus,
        [FromQuery] string? liveStatus,
        [FromQuery] Guid? sellerProfileId,
        [FromQuery] string? city,
        [FromQuery] string? muhalla,
        [FromQuery] string? propertyType)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetPropertiesAsync(
            approvalStatus,
            liveStatus,
            sellerProfileId,
            city,
            muhalla,
            propertyType
        );

        return Ok(result);
    }

    [HttpGet("properties/{propertyId}")]
    public async Task<IActionResult> GetPropertyDetail(Guid propertyId)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetPropertyDetailAsync(propertyId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpGet("pending-properties")]
    public async Task<IActionResult> GetPendingProperties()
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.GetPendingPropertiesAsync();

        return Ok(result);
    }

    [HttpPost("approve-property")]
    public async Task<IActionResult> ApproveProperty(AdminPropertyActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.ApprovePropertyAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("reject-property")]
    public async Task<IActionResult> RejectProperty(AdminPropertyActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.RejectPropertyAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("restore-property")]
    public async Task<IActionResult> RestoreProperty(AdminPropertyActionRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var adminUserId = GetUserId();

        var result = await _adminService.RestorePropertyAsync(adminUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpDelete("permanent-delete-property")]
    public async Task<IActionResult> PermanentDeleteProperty(AdminPropertyDeleteRequest request)
    {
        if (!IsAdmin())
        {
            return Forbid();
        }

        var result = await _adminService.PermanentDeletePropertyAsync(
            request,
            _environment.WebRootPath
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    private bool IsAdmin()
    {
        var role = User.FindFirstValue(ClaimTypes.Role);
        return role == "admin";
    }

    private Guid GetUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(userIdValue!);
    }
}