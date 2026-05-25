namespace PropertyERP.Application.DTOs;

public class SystemSettingResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid SettingId { get; set; }

    public string SettingKey { get; set; } = string.Empty;

    public string SettingValue { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsPublic { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }
}