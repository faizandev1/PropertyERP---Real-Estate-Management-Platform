using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestAuthController : ControllerBase
{
    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var fullName = User.FindFirstValue(ClaimTypes.Name);
        var phone = User.FindFirstValue(ClaimTypes.MobilePhone);
        var role = User.FindFirstValue(ClaimTypes.Role);
        var status = User.FindFirstValue("status");

        return Ok(new
        {
            message = "JWT token is valid.",
            userId,
            fullName,
            phone,
            role,
            status
        });
    }
}