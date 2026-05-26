using System.Net.Http.Headers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Infrastructure.Data;
using System.Security.Claims;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PropertyController : ControllerBase
{
    private const string PythonImageServiceUrl = "http://localhost:8001/process";

    private static readonly HttpClient ImageServiceHttpClient = new()
    {
        Timeout = TimeSpan.FromSeconds(35)
    };

    private readonly IPropertyService _propertyService;
    private readonly IWebHostEnvironment _environment;
    private readonly AppDbContext _dbContext;

    public PropertyController(
        IPropertyService propertyService,
        IWebHostEnvironment environment,
        AppDbContext dbContext)
    {
        _propertyService = propertyService;
        _environment = environment;
        _dbContext = dbContext;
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

        var originalImageBytes = await ReadFileBytesAsync(request.File);
        var imageSettings = await GetImageUploadSettingsAsync();

        var optimizedImage = await TryOptimizeImageWithPythonAsync(
            request.File,
            originalImageBytes,
            imageSettings
        );

        string fileName;
        string filePath;
        string fileUrl;
        bool optimized;
        bool watermarkApplied;
        bool fallbackUsed;

        if (optimizedImage.Success && optimizedImage.Bytes.Length > 0)
        {
            fileName = $"{Guid.NewGuid()}.webp";
            filePath = Path.Combine(uploadFolder, fileName);

            await System.IO.File.WriteAllBytesAsync(filePath, optimizedImage.Bytes);

            optimized = true;
            watermarkApplied = optimizedImage.WatermarkApplied;
            fallbackUsed = false;
        }
        else
        {
            fileName = $"{Guid.NewGuid()}{extension}";
            filePath = Path.Combine(uploadFolder, fileName);

            await System.IO.File.WriteAllBytesAsync(filePath, originalImageBytes);

            optimized = false;
            watermarkApplied = false;
            fallbackUsed = true;
        }

        fileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{fileName}";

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
            message = optimized
                ? "Image optimized, watermarked and uploaded successfully."
                : "Image uploaded successfully. Optimization service was not available, so original image was saved.",
            fileUrl,
            optimized,
            watermarkApplied,
            fallbackUsed,
            watermarkSettings = new
            {
                imageSettings.WatermarkEnabled,
                imageSettings.WatermarkType,
                imageSettings.WatermarkText,
                imageSettings.WatermarkPosition,
                imageSettings.WatermarkOpacity,
                imageSettings.WatermarkSize,
                imageSettings.MaxWidth,
                imageSettings.MaxHeight,
                imageSettings.Quality
            },
            originalSizeKb = optimizedImage.OriginalSizeKb,
            optimizedSizeKb = optimizedImage.OptimizedSizeKb,
            compressionPercent = optimizedImage.CompressionPercent,
            blurScore = optimizedImage.BlurScore,
            qualityStatus = optimizedImage.QualityStatus,
            enhanced = optimizedImage.Enhanced,
            suggestions = optimizedImage.Suggestions,
            optimizationError = optimizedImage.ErrorMessage,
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

    private async Task<ImageUploadSettings> GetImageUploadSettingsAsync()
    {
        var keys = new[]
        {
            "image_watermark_enabled",
            "image_watermark_type",
            "image_watermark_text",
            "image_watermark_position",
            "image_watermark_opacity",
            "image_watermark_size",
            "image_watermark_max_width",
            "image_watermark_max_height",
            "image_watermark_quality"
        };

        var settings = await _dbContext.SystemSettings
            .Where(x => keys.Contains(x.SettingKey))
            .ToDictionaryAsync(x => x.SettingKey, x => x.SettingValue);

        string GetValue(string key, string fallback)
        {
            return settings.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value)
                ? value.Trim()
                : fallback;
        }

        var watermarkEnabled = GetValue("image_watermark_enabled", "true")
            .Equals("true", StringComparison.OrdinalIgnoreCase);

        var watermarkType = watermarkEnabled
            ? GetValue("image_watermark_type", "text").ToLowerInvariant()
            : "none";

        if (watermarkType != "text" && watermarkType != "none")
        {
            watermarkType = "text";
        }

        return new ImageUploadSettings
        {
            WatermarkEnabled = watermarkEnabled,
            WatermarkType = watermarkType,
            WatermarkText = GetValue("image_watermark_text", "PropertyERP"),
            WatermarkPosition = GetValue("image_watermark_position", "diagonal"),
            WatermarkOpacity = GetValue("image_watermark_opacity", "0.24"),
            WatermarkSize = GetValue("image_watermark_size", "0.045"),
            MaxWidth = GetValue("image_watermark_max_width", "1600"),
            MaxHeight = GetValue("image_watermark_max_height", "1600"),
            Quality = GetValue("image_watermark_quality", "82")
        };
    }

    private static async Task<byte[]> ReadFileBytesAsync(IFormFile file)
    {
        await using var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream);
        return memoryStream.ToArray();
    }

    private static async Task<ImageOptimizationResult> TryOptimizeImageWithPythonAsync(
        IFormFile file,
        byte[] imageBytes,
        ImageUploadSettings imageSettings)
    {
        try
        {
            using var formData = new MultipartFormDataContent();

            var imageContent = new ByteArrayContent(imageBytes);
            imageContent.Headers.ContentType = new MediaTypeHeaderValue(
                string.IsNullOrWhiteSpace(file.ContentType)
                    ? "image/jpeg"
                    : file.ContentType
            );

            formData.Add(imageContent, "image", file.FileName);

            formData.Add(new StringContent(imageSettings.WatermarkType), "watermark_type");
            formData.Add(new StringContent(imageSettings.WatermarkText), "watermark_text");
            formData.Add(new StringContent(imageSettings.WatermarkPosition), "watermark_position");
            formData.Add(new StringContent(imageSettings.WatermarkOpacity), "watermark_opacity");
            formData.Add(new StringContent(imageSettings.WatermarkSize), "watermark_size");
            formData.Add(new StringContent(imageSettings.MaxWidth), "max_width");
            formData.Add(new StringContent(imageSettings.MaxHeight), "max_height");
            formData.Add(new StringContent(imageSettings.Quality), "quality");

            using var response = await ImageServiceHttpClient.PostAsync(
                PythonImageServiceUrl,
                formData
            );

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();

                return ImageOptimizationResult.Fail(
                    $"Python image service failed with status {(int)response.StatusCode}: {error}"
                );
            }

            var optimizedBytes = await response.Content.ReadAsByteArrayAsync();

            if (optimizedBytes.Length == 0)
            {
                return ImageOptimizationResult.Fail("Python image service returned empty image.");
            }

            var headers = response.Headers;

            return ImageOptimizationResult.Ok(
                optimizedBytes,
                GetHeaderValue(headers, "X-Original-Size-Kb"),
                GetHeaderValue(headers, "X-Optimized-Size-Kb"),
                GetHeaderValue(headers, "X-Compression-Percent"),
                GetHeaderValue(headers, "X-Blur-Score"),
                GetHeaderValue(headers, "X-Quality-Status"),
                GetHeaderValue(headers, "X-Enhanced"),
                GetHeaderValue(headers, "X-Watermark-Applied"),
                GetHeaderValue(headers, "X-Suggestions")
            );
        }
        catch (Exception error)
        {
            return ImageOptimizationResult.Fail(error.Message);
        }
    }

    private static string GetHeaderValue(
        HttpResponseHeaders headers,
        string headerName)
    {
        if (!headers.TryGetValues(headerName, out var values))
        {
            return "";
        }

        return values.FirstOrDefault() ?? "";
    }

    private sealed class ImageUploadSettings
    {
        public bool WatermarkEnabled { get; init; }

        public string WatermarkType { get; init; } = "text";

        public string WatermarkText { get; init; } = "PropertyERP";

        public string WatermarkPosition { get; init; } = "diagonal";

        public string WatermarkOpacity { get; init; } = "0.24";

        public string WatermarkSize { get; init; } = "0.045";

        public string MaxWidth { get; init; } = "1600";

        public string MaxHeight { get; init; } = "1600";

        public string Quality { get; init; } = "82";
    }

    private sealed class ImageOptimizationResult
    {
        public bool Success { get; private init; }

        public byte[] Bytes { get; private init; } = Array.Empty<byte>();

        public string ErrorMessage { get; private init; } = "";

        public string OriginalSizeKb { get; private init; } = "";

        public string OptimizedSizeKb { get; private init; } = "";

        public string CompressionPercent { get; private init; } = "";

        public string BlurScore { get; private init; } = "";

        public string QualityStatus { get; private init; } = "";

        public bool Enhanced { get; private init; }

        public bool WatermarkApplied { get; private init; }

        public string Suggestions { get; private init; } = "";

        public static ImageOptimizationResult Ok(
            byte[] bytes,
            string originalSizeKb,
            string optimizedSizeKb,
            string compressionPercent,
            string blurScore,
            string qualityStatus,
            string enhanced,
            string watermarkApplied,
            string suggestions)
        {
            return new ImageOptimizationResult
            {
                Success = true,
                Bytes = bytes,
                OriginalSizeKb = originalSizeKb,
                OptimizedSizeKb = optimizedSizeKb,
                CompressionPercent = compressionPercent,
                BlurScore = blurScore,
                QualityStatus = qualityStatus,
                Enhanced = enhanced.Equals("true", StringComparison.OrdinalIgnoreCase),
                WatermarkApplied = watermarkApplied.Equals("true", StringComparison.OrdinalIgnoreCase),
                Suggestions = suggestions
            };
        }

        public static ImageOptimizationResult Fail(string errorMessage)
        {
            return new ImageOptimizationResult
            {
                Success = false,
                ErrorMessage = errorMessage
            };
        }
    }
}

public class PropertyUploadMediaRequest
{
    public Guid PropertyId { get; set; }

    public IFormFile File { get; set; } = default!;

    public int SortOrder { get; set; }

    public bool IsPrimary { get; set; }
}