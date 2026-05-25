using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PropertyController : ControllerBase
{
    private readonly IPropertyService _propertyService;
    private readonly IWebHostEnvironment _environment;

    public PropertyController(
        IPropertyService propertyService,
        IWebHostEnvironment environment)
    {
        _propertyService = propertyService;
        _environment = environment;
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateProperty(PropertyCreateRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.CreatePropertyAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPut("update")]
    public async Task<IActionResult> UpdateProperty(PropertyUpdateRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.UpdatePropertyAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("delete")]
    public async Task<IActionResult> DeleteProperty(PropertyDeleteRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.DeletePropertyAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("my-properties")]
    public async Task<IActionResult> GetMyProperties()
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.GetMyPropertiesAsync(userId);

        return Ok(result);
    }

    [HttpGet("my-properties/{propertyId}")]
    public async Task<IActionResult> GetMyPropertyDetail(Guid propertyId)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.GetMyPropertyDetailAsync(userId, propertyId);

        if (!result.Success)
        {
            return NotFound(result);
        }

        return Ok(result);
    }

    [HttpPost("toggle-booked")]
    public async Task<IActionResult> ToggleBooked(PropertyBookedRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.ToggleBookedAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("add-media")]
    public async Task<IActionResult> AddMedia(PropertyMediaRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.AddPropertyMediaAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("upload-media")]
    [RequestSizeLimit(10_000_000)]
    public async Task<IActionResult> UploadMedia([FromForm] PropertyUploadMediaRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        if (request.File == null || request.File.Length == 0)
        {
            return BadRequest(new
            {
                success = false,
                message = "Image file is required."
            });
        }

        var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
        var extension = Path.GetExtension(request.File.FileName).ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new
            {
                success = false,
                message = "Only JPG, JPEG, PNG and WEBP images are allowed."
            });
        }

        var allowedContentTypes = new[]
        {
            "image/jpeg",
            "image/png",
            "image/webp"
        };

        if (!allowedContentTypes.Contains(request.File.ContentType.ToLowerInvariant()))
        {
            return BadRequest(new
            {
                success = false,
                message = "Invalid image type."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var webRootPath = _environment.WebRootPath;

        if (string.IsNullOrWhiteSpace(webRootPath))
        {
            webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        }

        var uploadFolder = Path.Combine(webRootPath, "uploads", "properties");

        if (!Directory.Exists(uploadFolder))
        {
            Directory.CreateDirectory(uploadFolder);
        }

        var fileName = $"{Guid.NewGuid()}{extension}";
        var filePath = Path.Combine(uploadFolder, fileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.File.CopyToAsync(stream);
        }

        var fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{fileName}";

        var mediaRequest = new PropertyMediaRequest
        {
            PropertyId = request.PropertyId,
            MediaType = "image",
            FileUrl = fileUrl,
            SortOrder = request.SortOrder,
            IsPrimary = request.IsPrimary
        };

        var result = await _propertyService.AddPropertyMediaAsync(userId, mediaRequest);

        if (!result.Success)
        {
            if (System.IO.File.Exists(filePath))
            {
                System.IO.File.Delete(filePath);
            }

            return BadRequest(result);
        }

        return Ok(new
        {
            success = true,
            message = "Image uploaded successfully.",
            fileUrl,
            result
        });
    }

    [HttpPost("delete-media")]
    public async Task<IActionResult> DeleteMedia(DeletePropertyMediaRequest request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userIdValue))
        {
            return Unauthorized(new
            {
                success = false,
                message = "Invalid token."
            });
        }

        var userId = Guid.Parse(userIdValue);

        var result = await _propertyService.DeletePropertyMediaAsync(
            userId,
            request,
            _environment.WebRootPath
        );

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpGet("{propertyId}/media")]
    [AllowAnonymous]
    public async Task<IActionResult> GetMedia(Guid propertyId)
    {
        var result = await _propertyService.GetPropertyMediaAsync(propertyId);

        return Ok(result);
    }
}

public class PropertyUploadMediaRequest
{
    public Guid PropertyId { get; set; }

    public IFormFile File { get; set; } = default!;

    public int SortOrder { get; set; }

    public bool IsPrimary { get; set; }
}