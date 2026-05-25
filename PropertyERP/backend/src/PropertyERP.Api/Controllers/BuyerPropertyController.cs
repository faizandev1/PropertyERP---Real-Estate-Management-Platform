using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BuyerPropertyController : ControllerBase
{
    private readonly IPropertyService _propertyService;

    public BuyerPropertyController(IPropertyService propertyService)
    {
        _propertyService = propertyService;
    }

    [HttpPost("search")]
    [AllowAnonymous]
    public async Task<IActionResult> Search(PropertySearchRequest request)
    {
        var isLoggedIn = User.Identity?.IsAuthenticated == true;

        var result = await _propertyService.GetLivePropertiesAsync(
            request,
            includeContact: isLoggedIn
        );

        return Ok(result);
    }

    [HttpGet("live")]
    [AllowAnonymous]
    public async Task<IActionResult> GetLive()
    {
        var isLoggedIn = User.Identity?.IsAuthenticated == true;

        var result = await _propertyService.GetLivePropertiesAsync(
            new PropertySearchRequest(),
            includeContact: isLoggedIn
        );

        return Ok(result);
    }

    [HttpGet("{propertyId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetDetail(Guid propertyId)
    {
        var isLoggedIn = User.Identity?.IsAuthenticated == true;

        var result = await _propertyService.GetLivePropertyDetailAsync(
            propertyId,
            includeContact: isLoggedIn
        );

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }
}