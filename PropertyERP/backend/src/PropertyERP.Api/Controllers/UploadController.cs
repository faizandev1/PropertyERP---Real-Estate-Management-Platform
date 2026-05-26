using System.Net.Http.Headers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UploadController : ControllerBase
{
    private const string PythonImageServiceUrl = "http://localhost:8001/process";

    private static readonly HttpClient ImageServiceHttpClient = new()
    {
        Timeout = TimeSpan.FromSeconds(35)
    };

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

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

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

        var webRootPath = _environment.WebRootPath;

        if (string.IsNullOrWhiteSpace(webRootPath))
        {
            webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        }

        var uploadsFolder = Path.Combine(
            webRootPath,
            "uploads",
            "properties"
        );

        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }

        if (isVideo)
        {
            var videoFileName = $"{Guid.NewGuid()}{extension}";
            var videoFilePath = Path.Combine(uploadsFolder, videoFileName);

            await using (var stream = new FileStream(videoFilePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var videoFileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{videoFileName}";

            return Ok(new
            {
                success = true,
                message = "Video uploaded successfully.",
                mediaType = "video",
                fileUrl = videoFileUrl,
                optimized = false,
                watermarkApplied = false,
                fallbackUsed = false
            });
        }

        var originalImageBytes = await ReadFileBytesAsync(file);

        var optimizedImage = await TryOptimizeImageWithPythonAsync(
            file,
            originalImageBytes
        );

        if (optimizedImage.Success && optimizedImage.Bytes.Length > 0)
        {
            var imageFileName = $"{Guid.NewGuid()}.webp";
            var imageFilePath = Path.Combine(uploadsFolder, imageFileName);

            await System.IO.File.WriteAllBytesAsync(imageFilePath, optimizedImage.Bytes);

            var imageFileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{imageFileName}";

            return Ok(new
            {
                success = true,
                message = "Image optimized, watermarked and uploaded successfully.",
                mediaType = "image",
                fileUrl = imageFileUrl,
                optimized = true,
                watermarkApplied = optimizedImage.WatermarkApplied,
                fallbackUsed = false,
                originalSizeKb = optimizedImage.OriginalSizeKb,
                optimizedSizeKb = optimizedImage.OptimizedSizeKb,
                compressionPercent = optimizedImage.CompressionPercent,
                blurScore = optimizedImage.BlurScore,
                qualityStatus = optimizedImage.QualityStatus,
                enhanced = optimizedImage.Enhanced,
                suggestions = optimizedImage.Suggestions
            });
        }

        var fallbackFileName = $"{Guid.NewGuid()}{extension}";
        var fallbackFilePath = Path.Combine(uploadsFolder, fallbackFileName);

        await System.IO.File.WriteAllBytesAsync(fallbackFilePath, originalImageBytes);

        var fallbackFileUrl = $"{Request.Scheme}://{Request.Host}/uploads/properties/{fallbackFileName}";

        return Ok(new
        {
            success = true,
            message = "Image uploaded successfully. Optimization service was not available, so original image was saved.",
            mediaType = "image",
            fileUrl = fallbackFileUrl,
            optimized = false,
            watermarkApplied = false,
            fallbackUsed = true,
            optimizationError = optimizedImage.ErrorMessage
        });
    }

    private static async Task<byte[]> ReadFileBytesAsync(IFormFile file)
    {
        await using var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream);
        return memoryStream.ToArray();
    }

    private static async Task<ImageOptimizationResult> TryOptimizeImageWithPythonAsync(
        IFormFile file,
        byte[] imageBytes)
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

            formData.Add(new StringContent("text"), "watermark_type");
            formData.Add(new StringContent("PropertyERP"), "watermark_text");
            formData.Add(new StringContent("diagonal"), "watermark_position");
            formData.Add(new StringContent("0.24"), "watermark_opacity");
            formData.Add(new StringContent("0.045"), "watermark_size");
            formData.Add(new StringContent("1600"), "max_width");
            formData.Add(new StringContent("1600"), "max_height");
            formData.Add(new StringContent("82"), "quality");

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