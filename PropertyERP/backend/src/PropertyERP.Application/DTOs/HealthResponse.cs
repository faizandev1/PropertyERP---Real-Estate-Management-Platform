namespace PropertyERP.Application.DTOs;

public class HealthResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public string ApiStatus { get; set; } = string.Empty;

    public string DatabaseStatus { get; set; } = string.Empty;

    public DateTime ServerTimeUtc { get; set; }
}