using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HomeController : ControllerBase
{
    private readonly IHomeService _homeService;

    public HomeController(IHomeService homeService)
    {
        _homeService = homeService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var result = await _homeService.GetSummaryAsync();

        return Ok(result);
    }
}