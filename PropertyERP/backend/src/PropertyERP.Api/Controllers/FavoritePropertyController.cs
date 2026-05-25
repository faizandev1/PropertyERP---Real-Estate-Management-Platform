using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FavoritePropertyController : ControllerBase
{
    private readonly IFavoritePropertyService _favoritePropertyService;

    public FavoritePropertyController(IFavoritePropertyService favoritePropertyService)
    {
        _favoritePropertyService = favoritePropertyService;
    }

    [HttpPost("toggle")]
    public async Task<IActionResult> ToggleFavorite(FavoritePropertyRequest request)
    {
        if (!IsBuyer())
        {
            return Forbid();
        }

        var buyerUserId = GetUserId();

        var result = await _favoritePropertyService.ToggleFavoriteAsync(
            buyerUserId,
            request
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("my-favorites")]
    public async Task<IActionResult> GetMyFavorites()
    {
        if (!IsBuyer())
        {
            return Forbid();
        }

        var buyerUserId = GetUserId();

        var result = await _favoritePropertyService.GetMyFavoritesAsync(buyerUserId);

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