using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;

namespace PropertyERP.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SystemSettingController : ControllerBase
{
    private readonly ISystemSettingService _systemSettingService;

    public SystemSettingController(ISystemSettingService systemSettingService)
    {
        _systemSettingService = systemSettingService;
    }

    [HttpGet("public")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPublicSettings()
    {
        var result = await _systemSettingService.GetPublicSettingsAsync();

        return Ok(result);
    }

    [HttpGet("key/{settingKey}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetSettingByKey(string settingKey)
    {
        var result = await _systemSettingService.GetSettingByKeyAsync(settingKey);

        if (!result.Success)
        {
            return NotFound(result);
        }

        if (!result.IsPublic)
        {
            return NotFound(new SystemSettingResponse
            {
                Success = false,
                Message = "Setting not found."
            });
        }

        return Ok(result);
    }

    [HttpGet("admin/all")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAllSettingsForAdmin()
    {
        var result = await _systemSettingService.GetAllSettingsAsync();

        return Ok(result);
    }

    [HttpPost("admin/upsert")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpsertSetting(SystemSettingUpdateRequest request)
    {
        var result = await _systemSettingService.UpsertSettingAsync(request);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    [HttpPost("admin/seed-defaults")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> SeedDefaultSettings()
    {
        var result = await _systemSettingService.SeedDefaultSettingsAsync();

        return Ok(result);
    }
}