namespace PropertyERP.Application.DTOs;

public class ErrorResponse
{
    public bool Success { get; set; } = false;

    public string Message { get; set; } = string.Empty;

    public string? ErrorCode { get; set; }

    public string? TraceId { get; set; }
}