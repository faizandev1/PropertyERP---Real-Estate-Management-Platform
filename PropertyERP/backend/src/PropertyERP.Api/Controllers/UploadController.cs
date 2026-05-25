using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UploadController : ControllerBase
{
    private readonly IWebHostEnvironment _environment;

    public UploadController(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    [HttpPost("property-media")]
    public async Task<IActionResult> UploadPropertyMedia(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new
            {
                success = false,
                message = "No file uploaded."
            });
        }

        var allowedImageExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var allowedVideoExtensions = new[] { ".mp4", ".mov", ".webm" };

        var extension = Path.GetExtension(file.FileName).ToLower();

        var isImage = allowedImageExtensions.Contains(extension);
        var isVideo = allowedVideoExtensions.Contains(extension);

        if (!isImage && !isVideo)
        {
            return BadRequest(new
            {
                success = false,
                message = "Only JPG, JPEG, PNG, WEBP, MP4, MOV, and WEBM files are allowed."
            });
        }

        var maxImageSize = 5 * 1024 * 1024;
        var maxVideoSize = 50 * 1024 * 1024;

        if (isImage && file.Length > maxImageSize)
        {
            return BadRequest(new
            {
                success = false,
                message = "Image size must be maximum 5MB."
            });
        }

        if (isVideo && file.Length > maxVideoSize)
        {
            return BadRequest(new
            {
                success = false,
                message = "Video size must be maximum 50MB."
            });
        }

        var uploadsFolder = Path.Combine(
            _environment.WebRootPath,
            "uploads",
            "properties"
        );

        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        var safeFileName = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadsFolder, safeFileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{safeFileName}";

        return Ok(new
        {
            success = true,
            message = "File uploaded successfully.",
            mediaType = isImage ? "image" : "video",
            fileUrl
        });
    }
}