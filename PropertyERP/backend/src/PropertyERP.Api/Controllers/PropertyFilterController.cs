using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PropertyFilterController : ControllerBase
{
    private readonly IPropertyFilterService _propertyFilterService;

    public PropertyFilterController(IPropertyFilterService propertyFilterService)
    {
        _propertyFilterService = propertyFilterService;
    }

    [HttpGet("options")]
    public async Task<IActionResult> GetOptions()
    {
        var result = await _propertyFilterService.GetOptionsAsync();

        return Ok(result);
    }
}