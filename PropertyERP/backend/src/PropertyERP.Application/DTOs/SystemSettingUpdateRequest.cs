namespace PropertyERP.Application.DTOs;

public class SystemSettingUpdateRequest
{
    public string SettingKey { get; set; } = string.Empty;

    public string SettingValue { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsPublic { get; set; }
}