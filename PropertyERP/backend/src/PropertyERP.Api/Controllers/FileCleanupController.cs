using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.Interfaces;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "admin")]
public class FileCleanupController : ControllerBase
{
    private readonly IFileCleanupService _fileCleanupService;
    private readonly IWebHostEnvironment _webHostEnvironment;

    public FileCleanupController(
        IFileCleanupService fileCleanupService,
        IWebHostEnvironment webHostEnvironment)
    {
        _fileCleanupService = fileCleanupService;
        _webHostEnvironment = webHostEnvironment;
    }

    [HttpPost("unused-property-files")]
    public async Task<IActionResult> CleanupUnusedPropertyFiles()
    {
        var result = await _fileCleanupService.CleanupUnusedPropertyFilesAsync(
            _webHostEnvironment.WebRootPath
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }
}