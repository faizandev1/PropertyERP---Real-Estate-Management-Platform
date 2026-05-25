using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WebsiteAssetController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;

    public WebsiteAssetController(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    [Authorize(Roles = "admin")]
    [HttpPost("admin/upload")]
    public async Task<IActionResult> UploadWebsiteAsset([FromForm] IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new
            {
                success = false,
                message = "No file uploaded."
            });
        }

        var allowedTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/webp"
        };

        if (!allowedTypes.Contains(file.ContentType.ToLower()))
        {
            return BadRequest(new
            {
                success = false,
                message = "Only JPG, PNG and WEBP images are allowed."
            });
        }

        const long maxFileSize = 2 * 1024 * 1024;

        if (file.Length > maxFileSize)
        {
            return BadRequest(new
            {
                success = false,
                message = "Image size must be less than 2MB."
            });
        }

        var extension = Path.GetExtension(file.FileName).ToLower();

        var allowedExtensions = new[]
        {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
        };

        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new
            {
                success = false,
                message = "Only JPG, PNG and WEBP images are allowed."
            });
        }

        var webRootPath = _environment.WebRootPath;

        if (string.IsNullOrWhiteSpace(webRootPath))
        {
            webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        }

        var uploadFolder = Path.Combine(webRootPath, "uploads", "website");

        if (!Directory.Exists(uploadFolder))
        {
            Directory.CreateDirectory(uploadFolder);
        }

        var fileName = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadFolder, fileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var fileUrl = $"/uploads/website/{fileName}";

        return Ok(new
        {
            success = true,
            message = "Image uploaded successfully.",
            fileUrl
        });
    }
}