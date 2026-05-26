using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class SystemSettingService : ISystemSettingService
{
    private readonly AppDbContext _dbContext;

    private static readonly string[] AllowedSettingKeys =
    {
        "site_name",
        "site_tagline",
        "support_phone",
        "support_email",
        "support_whatsapp",
        "office_address",
        "currency",
        "default_city",
        "maintenance_mode",

        "home_hero_title",
        "home_hero_subtitle",
        "home_hero_background_image",
        "home_hero_overlay_color",
        "home_hero_overlay_opacity",
        "home_hero_text_color",
        "home_hero_alignment",
        "home_hero_height",
        "home_primary_button_text",
        "home_secondary_button_text",

        "home_filter_background_opacity",
        "home_filter_blur",
        "home_filter_border_opacity",
        "home_filter_shadow",
        "home_filter_input_opacity",

        "home_section_background_color",
        "home_card_radius",
        "home_card_shadow",

        "home_services_title",
        "home_services_subtitle",
        "home_service_1_title",
        "home_service_1_text",
        "home_service_2_title",
        "home_service_2_text",
        "home_service_3_title",
        "home_service_3_text",

        "footer_about_text",
        "footer_copyright_text",
        "footer_link_1_label",
        "footer_link_1_url",
        "footer_link_2_label",
        "footer_link_2_url",
        "footer_link_3_label",
        "footer_link_3_url",

        "about_page_title",
        "about_page_content",
        "contact_page_title",
        "contact_page_content",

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

    public SystemSettingService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<SystemSettingResponse>> GetAllSettingsAsync()
    {
        var settings = await _dbContext.SystemSettings
            .OrderBy(x => x.SettingKey)
            .ToListAsync();

        return settings
            .Select(x => MapToResponse(x, true, "Setting loaded successfully."))
            .ToList();
    }

    public async Task<List<SystemSettingResponse>> GetPublicSettingsAsync()
    {
        var settings = await _dbContext.SystemSettings
            .Where(x => x.IsPublic)
            .OrderBy(x => x.SettingKey)
            .ToListAsync();

        return settings
            .Select(x => MapToResponse(x, true, "Public setting loaded successfully."))
            .ToList();
    }

    public async Task<SystemSettingResponse> GetSettingByKeyAsync(string settingKey)
    {
        if (string.IsNullOrWhiteSpace(settingKey))
        {
            return new SystemSettingResponse
            {
                Success = false,
                Message = "Setting key is required."
            };
        }

        var cleanKey = settingKey.Trim().ToLower();

        var setting = await _dbContext.SystemSettings
            .FirstOrDefaultAsync(x => x.SettingKey == cleanKey);

        if (setting == null)
        {
            return new SystemSettingResponse
            {
                Success = false,
                Message = "Setting not found."
            };
        }

        return MapToResponse(setting, true, "Setting loaded successfully.");
    }

    public async Task<SystemSettingResponse> UpsertSettingAsync(SystemSettingUpdateRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SettingKey))
        {
            return new SystemSettingResponse
            {
                Success = false,
                Message = "Setting key is required."
            };
        }

        var cleanKey = request.SettingKey.Trim().ToLower();

        if (!AllowedSettingKeys.Contains(cleanKey))
        {
            return new SystemSettingResponse
            {
                Success = false,
                Message = $"Invalid setting key. Allowed keys are: {string.Join(", ", AllowedSettingKeys)}."
            };
        }

        request.SettingValue ??= string.Empty;

        var validationMessage = ValidateSettingValue(cleanKey, request.SettingValue);

        if (!string.IsNullOrWhiteSpace(validationMessage))
        {
            return new SystemSettingResponse
            {
                Success = false,
                Message = validationMessage
            };
        }

        var setting = await UpsertInternalAsync(
            cleanKey,
            request.SettingValue,
            request.Description,
            request.IsPublic
        );

        await _dbContext.SaveChangesAsync();

        return MapToResponse(setting, true, "Setting saved successfully.");
    }

    public async Task<List<SystemSettingResponse>> SeedDefaultSettingsAsync()
    {
        await UpsertInternalAsync("site_name", "Rabwah Properties", "Website name", true);
        await UpsertInternalAsync("site_tagline", "Rabwah property platform", "Website tagline", true);
        await UpsertInternalAsync("support_phone", "03001112222", "Support phone number", true);
        await UpsertInternalAsync("support_email", "support@propertyerp.com", "Support email address", true);
        await UpsertInternalAsync("support_whatsapp", "03001112222", "Support WhatsApp number", true);
        await UpsertInternalAsync("office_address", "Rabwah, Pakistan", "Office address", true);
        await UpsertInternalAsync("currency", "PKR", "Default currency", true);
        await UpsertInternalAsync("default_city", "Rabwah", "Default city", true);
        await UpsertInternalAsync("maintenance_mode", "false", "Enable or disable website maintenance mode", true);

        await UpsertInternalAsync("home_hero_title", "Find property in Rabwah", "Home hero title", true);
        await UpsertInternalAsync("home_hero_subtitle", "Search homes, plots, shops and rental houses by area, price and property type.", "Home hero subtitle", true);
        await UpsertInternalAsync("home_hero_background_image", "", "Home hero background image", true);
        await UpsertInternalAsync("home_hero_overlay_color", "#020617", "Home hero overlay color", true);
        await UpsertInternalAsync("home_hero_overlay_opacity", "32", "Home hero overlay opacity", true);
        await UpsertInternalAsync("home_hero_text_color", "light", "Home hero text color", true);
        await UpsertInternalAsync("home_hero_alignment", "left", "Home hero alignment", true);
        await UpsertInternalAsync("home_hero_height", "medium", "Home hero height", true);
        await UpsertInternalAsync("home_primary_button_text", "Search properties", "Home primary button text", true);
        await UpsertInternalAsync("home_secondary_button_text", "List property", "Home secondary button text", true);

        await UpsertInternalAsync("home_filter_background_opacity", "98", "Home filter background opacity", true);
        await UpsertInternalAsync("home_filter_blur", "10", "Home filter blur", true);
        await UpsertInternalAsync("home_filter_border_opacity", "100", "Home filter border opacity", true);
        await UpsertInternalAsync("home_filter_shadow", "soft", "Home filter shadow", true);
        await UpsertInternalAsync("home_filter_input_opacity", "100", "Home filter input opacity", true);

        await UpsertInternalAsync("home_section_background_color", "#f8fafc", "Home section background color", true);
        await UpsertInternalAsync("home_card_radius", "medium", "Home card radius", true);
        await UpsertInternalAsync("home_card_shadow", "soft", "Home card shadow", true);

        await UpsertInternalAsync("home_services_title", "Property services", "Home services title", true);
        await UpsertInternalAsync("home_services_subtitle", "Buy, rent and sell property in Rabwah.", "Home services subtitle", true);
        await UpsertInternalAsync("home_service_1_title", "Buy property", "Home service 1 title", true);
        await UpsertInternalAsync("home_service_1_text", "Search available houses, plots and shops in Rabwah.", "Home service 1 text", true);
        await UpsertInternalAsync("home_service_2_title", "Rent house", "Home service 2 title", true);
        await UpsertInternalAsync("home_service_2_text", "Find rental homes by muhalla, price and property type.", "Home service 2 text", true);
        await UpsertInternalAsync("home_service_3_title", "Sell property", "Home service 3 title", true);
        await UpsertInternalAsync("home_service_3_text", "Register as seller and submit your property for review.", "Home service 3 text", true);

        await UpsertInternalAsync("footer_about_text", "Rabwah Properties helps buyers, sellers and tenants search property listings in one clean platform.", "Footer about text", true);
        await UpsertInternalAsync("footer_copyright_text", "© 2026 Rabwah Properties. All rights reserved.", "Footer copyright text", true);
        await UpsertInternalAsync("footer_link_1_label", "About us", "Footer link 1 label", true);
        await UpsertInternalAsync("footer_link_1_url", "/about", "Footer link 1 URL", true);
        await UpsertInternalAsync("footer_link_2_label", "Contact", "Footer link 2 label", true);
        await UpsertInternalAsync("footer_link_2_url", "/contact", "Footer link 2 URL", true);
        await UpsertInternalAsync("footer_link_3_label", "Properties", "Footer link 3 label", true);
        await UpsertInternalAsync("footer_link_3_url", "/#properties", "Footer link 3 URL", true);

        await UpsertInternalAsync("about_page_title", "About us", "About page title", true);
        await UpsertInternalAsync("about_page_content", "", "About page content", true);
        await UpsertInternalAsync("contact_page_title", "Contact us", "Contact page title", true);
        await UpsertInternalAsync("contact_page_content", "", "Contact page content", true);

        await UpsertInternalAsync("image_watermark_enabled", "true", "Enable watermark on uploaded property images", false);
        await UpsertInternalAsync("image_watermark_type", "text", "Watermark type: text or none", false);
        await UpsertInternalAsync("image_watermark_text", "PropertyERP", "Text shown as watermark", false);
        await UpsertInternalAsync("image_watermark_position", "diagonal", "Watermark position", false);
        await UpsertInternalAsync("image_watermark_opacity", "0.24", "Watermark opacity between 0.03 and 0.70", false);
        await UpsertInternalAsync("image_watermark_size", "0.045", "Watermark size between 0.02 and 0.18", false);
        await UpsertInternalAsync("image_watermark_max_width", "1600", "Maximum optimized image width", false);
        await UpsertInternalAsync("image_watermark_max_height", "1600", "Maximum optimized image height", false);
        await UpsertInternalAsync("image_watermark_quality", "82", "Optimized WebP quality", false);

        await _dbContext.SaveChangesAsync();

        return await GetAllSettingsAsync();
    }

    private async Task<SystemSetting> UpsertInternalAsync(
        string settingKey,
        string settingValue,
        string? description,
        bool isPublic)
    {
        var cleanKey = settingKey.Trim().ToLower();

        var setting = await _dbContext.SystemSettings
            .FirstOrDefaultAsync(x => x.SettingKey == cleanKey);

        if (setting == null)
        {
            setting = new SystemSetting
            {
                SettingKey = cleanKey,
                SettingValue = settingValue.Trim(),
                Description = string.IsNullOrWhiteSpace(description)
                    ? null
                    : description.Trim(),
                IsPublic = isPublic,
                CreatedAt = DateTime.UtcNow
            };

            await _dbContext.SystemSettings.AddAsync(setting);
        }
        else
        {
            setting.SettingValue = settingValue.Trim();
            setting.Description = string.IsNullOrWhiteSpace(description)
                ? null
                : description.Trim();
            setting.IsPublic = isPublic;
            setting.UpdatedAt = DateTime.UtcNow;
        }

        return setting;
    }

    private static string? ValidateSettingValue(string settingKey, string settingValue)
    {
        var cleanValue = settingValue.Trim();

        if (cleanValue.Length > 5000)
        {
            return "Setting value cannot be longer than 5000 characters.";
        }

        if (settingKey == "maintenance_mode" || settingKey == "image_watermark_enabled")
        {
            var lowerValue = cleanValue.ToLower();

            if (lowerValue != "true" && lowerValue != "false")
            {
                return $"{settingKey} value must be true or false.";
            }
        }

        if (settingKey == "currency" && cleanValue.Length > 10)
        {
            return "Currency value is too long.";
        }

        if (settingKey == "image_watermark_type")
        {
            var lowerValue = cleanValue.ToLower();

            if (lowerValue != "text" && lowerValue != "none")
            {
                return "Watermark type must be text or none.";
            }
        }

        if (settingKey == "image_watermark_position")
        {
            var lowerValue = cleanValue.ToLower();

            var validPositions = new[]
            {
                "center",
                "bottom_right",
                "bottom_left",
                "top_right",
                "top_left",
                "diagonal"
            };

            if (!validPositions.Contains(lowerValue))
            {
                return "Watermark position is invalid.";
            }
        }

        if (settingKey == "image_watermark_opacity")
        {
            if (!decimal.TryParse(cleanValue, out var value) || value < 0.03m || value > 0.70m)
            {
                return "Watermark opacity must be between 0.03 and 0.70.";
            }
        }

        if (settingKey == "image_watermark_size")
        {
            if (!decimal.TryParse(cleanValue, out var value) || value < 0.02m || value > 0.18m)
            {
                return "Watermark size must be between 0.02 and 0.18.";
            }
        }

        if (settingKey == "image_watermark_max_width" || settingKey == "image_watermark_max_height")
        {
            if (!int.TryParse(cleanValue, out var value) || value < 400 || value > 4000)
            {
                return "Image max width/height must be between 400 and 4000.";
            }
        }

        if (settingKey == "image_watermark_quality")
        {
            if (!int.TryParse(cleanValue, out var value) || value < 55 || value > 95)
            {
                return "Image quality must be between 55 and 95.";
            }
        }

        return null;
    }

    private static SystemSettingResponse MapToResponse(
        SystemSetting setting,
        bool success,
        string message)
    {
        return new SystemSettingResponse
        {
            Success = success,
            Message = message,
            SettingId = setting.Id,
            SettingKey = setting.SettingKey,
            SettingValue = setting.SettingValue,
            Description = setting.Description,
            IsPublic = setting.IsPublic,
            CreatedAt = setting.CreatedAt,
            UpdatedAt = setting.UpdatedAt
        };
    }
}