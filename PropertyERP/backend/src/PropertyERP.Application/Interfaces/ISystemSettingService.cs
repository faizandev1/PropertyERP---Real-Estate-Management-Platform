using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface ISystemSettingService
{
    Task<List<SystemSettingResponse>> GetAllSettingsAsync();

    Task<List<SystemSettingResponse>> GetPublicSettingsAsync();

    Task<SystemSettingResponse> GetSettingByKeyAsync(string settingKey);

    Task<SystemSettingResponse> UpsertSettingAsync(SystemSettingUpdateRequest request);

    Task<List<SystemSettingResponse>> SeedDefaultSettingsAsync();
}