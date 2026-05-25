using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PropertyInquiryController : ControllerBase
{
    private readonly IPropertyInquiryService _propertyInquiryService;

    public PropertyInquiryController(IPropertyInquiryService propertyInquiryService)
    {
        _propertyInquiryService = propertyInquiryService;
    }

    [HttpPost("create")]
    [AllowAnonymous]
    public async Task<IActionResult> CreateInquiry(PropertyInquiryRequest request)
    {
        Guid? buyerUserId = null;

        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!string.IsNullOrWhiteSpace(userIdValue) && Guid.TryParse(userIdValue, out var parsedUserId))
        {
            buyerUserId = parsedUserId;
        }

        var result = await _propertyInquiryService.CreateInquiryAsync(buyerUserId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("buyer-dashboard-stats")]
    public async Task<IActionResult> GetBuyerDashboardStats()
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (role != "buyer")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.GetBuyerDashboardStatsAsync(userId.Value);

        return Ok(result);
    }

    [HttpGet("my-buyer-inquiries")]
    [HttpGet("buyer")]
    public async Task<IActionResult> GetMyBuyerInquiries([FromQuery] string? status = null)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (role != "buyer")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.GetMyBuyerInquiriesAsync(
            userId.Value,
            status
        );

        return Ok(new
        {
            success = true,
            message = "Buyer inquiries loaded successfully.",
            totalRecords = result.Count,
            totalInquiries = result.Count,
            items = result
        });
    }

    [HttpGet("my-seller-inquiries")]
    [HttpGet("seller")]
    [HttpGet("seller/inquiries")]
    public async Task<IActionResult> GetMySellerInquiries([FromQuery] string? status = null)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (role != "seller")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.GetMySellerInquiriesAsync(
            userId.Value,
            status
        );

        return Ok(new
        {
            success = true,
            message = "Seller inquiries loaded successfully.",
            totalRecords = result.Count,
            totalInquiries = result.Count,
            items = result
        });
    }

    [HttpGet("admin/all")]
    public async Task<IActionResult> GetAllInquiries([FromQuery] string? status = null)
    {
        var role = GetUserRole();

        if (role != "admin")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.GetAllInquiriesAsync(status);

        return Ok(new
        {
            success = true,
            message = "All inquiries loaded successfully.",
            totalRecords = result.Count,
            totalInquiries = result.Count,
            items = result
        });
    }

    [HttpGet("{inquiryId}")]
    public async Task<IActionResult> GetInquiryDetail(Guid inquiryId)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (string.IsNullOrWhiteSpace(role))
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.GetInquiryDetailAsync(
            userId.Value,
            role,
            inquiryId
        );

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPost("update-status")]
    public async Task<IActionResult> UpdateInquiryStatus(InquiryStatusUpdateRequest request)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (role != "seller" && role != "admin")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.MarkInquiryStatusAsync(
            userId.Value,
            role,
            request.InquiryId,
            request.Status
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPut("{inquiryId}/status")]
    [HttpPatch("{inquiryId}/status")]
    public async Task<IActionResult> UpdateInquiryStatusByRoute(
        Guid inquiryId,
        InquiryStatusByRouteRequest request)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var role = GetUserRole();

        if (role != "seller" && role != "admin")
        {
            return Forbid();
        }

        var result = await _propertyInquiryService.MarkInquiryStatusAsync(
            userId.Value,
            role,
            inquiryId,
            request.Status
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    private Guid? GetUserId()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return null;
        }

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return null;
        }

        return userId;
    }

    private string GetUserRole()
    {
        return User.FindFirstValue(ClaimTypes.Role)?.Trim().ToLower() ?? string.Empty;
    }
}

public class InquiryStatusUpdateRequest
{
    public Guid InquiryId { get; set; }

    public string Status { get; set; } = string.Empty;
}

public class InquiryStatusByRouteRequest
{
    public string Status { get; set; } = string.Empty;
}