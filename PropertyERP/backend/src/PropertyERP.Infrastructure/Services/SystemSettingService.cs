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
        "contact_page_content"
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
        await UpsertInternalAsync("site_tagline", "Real estate platform", "Website short tagline", true);
        await UpsertInternalAsync("support_phone", "03001112222", "Support phone number", true);
        await UpsertInternalAsync("support_email", "support@propertyerp.com", "Support email address", true);
        await UpsertInternalAsync("support_whatsapp", "03001112222", "Support WhatsApp number", true);
        await UpsertInternalAsync("office_address", "Rabwah, Pakistan", "Office address", true);
        await UpsertInternalAsync("currency", "PKR", "Default currency", true);
        await UpsertInternalAsync("default_city", "Rabwah", "Default city", true);
        await UpsertInternalAsync("maintenance_mode", "false", "Enable or disable website maintenance mode", true);

        await UpsertInternalAsync(
            "home_hero_title",
            "Find, compare and contact property sellers faster.",
            "Homepage hero title",
            true
        );

        await UpsertInternalAsync(
            "home_hero_subtitle",
            "Search live properties by location, muhalla, purpose and type. Contact details unlock after login.",
            "Homepage hero subtitle",
            true
        );

        await UpsertInternalAsync(
            "home_hero_background_image",
            "",
            "Homepage hero background image URL",
            true
        );

        await UpsertInternalAsync(
            "home_hero_overlay_color",
            "#000000",
            "Homepage hero overlay color",
            true
        );

        await UpsertInternalAsync(
            "home_hero_overlay_opacity",
            "35",
            "Homepage hero overlay opacity from 0 to 90",
            true
        );

        await UpsertInternalAsync(
            "home_hero_text_color",
            "light",
            "Homepage hero text color: dark or light",
            true
        );

        await UpsertInternalAsync(
            "home_hero_alignment",
            "left",
            "Homepage hero text alignment: left or center",
            true
        );

        await UpsertInternalAsync(
            "home_hero_height",
            "medium",
            "Homepage hero height: small, medium or large",
            true
        );

        await UpsertInternalAsync(
            "home_primary_button_text",
            "Search properties",
            "Homepage primary button text",
            true
        );

        await UpsertInternalAsync(
            "home_secondary_button_text",
            "Dashboard",
            "Homepage secondary button text",
            true
        );

        await UpsertInternalAsync(
            "home_filter_background_opacity",
            "82",
            "Homepage search filter background opacity from 0 to 100",
            true
        );

        await UpsertInternalAsync(
            "home_filter_blur",
            "20",
            "Homepage search filter blur amount from 0 to 40",
            true
        );

        await UpsertInternalAsync(
            "home_filter_border_opacity",
            "65",
            "Homepage search filter border opacity from 0 to 100",
            true
        );

        await UpsertInternalAsync(
            "home_filter_shadow",
            "soft",
            "Homepage search filter shadow: none, soft or strong",
            true
        );

        await UpsertInternalAsync(
            "home_filter_input_opacity",
            "95",
            "Homepage search input opacity from 0 to 100",
            true
        );

        await UpsertInternalAsync(
            "home_section_background_color",
            "#f8fafc",
            "Homepage section background color",
            true
        );

        await UpsertInternalAsync(
            "home_card_radius",
            "medium",
            "Homepage card radius: small, medium or large",
            true
        );

        await UpsertInternalAsync(
            "home_card_shadow",
            "soft",
            "Homepage card shadow: none, soft or strong",
            true
        );

        await UpsertInternalAsync(
            "home_services_title",
            "Built for property teams",
            "Homepage services section title",
            true
        );

        await UpsertInternalAsync(
            "home_services_subtitle",
            "Manage sellers, listings, inquiries and approvals from one clean platform.",
            "Homepage services section subtitle",
            true
        );

        await UpsertInternalAsync(
            "home_service_1_title",
            "Verified Sellers",
            "Service card 1 title",
            true
        );

        await UpsertInternalAsync(
            "home_service_1_text",
            "Seller profiles and property listings can be reviewed before going live.",
            "Service card 1 text",
            true
        );

        await UpsertInternalAsync(
            "home_service_2_title",
            "Smart Inquiries",
            "Service card 2 title",
            true
        );

        await UpsertInternalAsync(
            "home_service_2_text",
            "Buyers can send inquiries and sellers can manage leads from the dashboard.",
            "Service card 2 text",
            true
        );

        await UpsertInternalAsync(
            "home_service_3_title",
            "Admin Control",
            "Service card 3 title",
            true
        );

        await UpsertInternalAsync(
            "home_service_3_text",
            "Approvals, reports, notifications and settings are handled in one place.",
            "Service card 3 text",
            true
        );

        await UpsertInternalAsync(
            "footer_about_text",
            "Rabwah Properties is a professional real estate platform for managing listings, sellers, buyers and property inquiries.",
            "Footer about text",
            true
        );

        await UpsertInternalAsync(
            "footer_copyright_text",
            "© 2026 Rabwah Properties. All rights reserved.",
            "Footer copyright text",
            true
        );

        await UpsertInternalAsync("footer_link_1_label", "About us", "Footer link 1 label", true);
        await UpsertInternalAsync("footer_link_1_url", "/about", "Footer link 1 URL", true);
        await UpsertInternalAsync("footer_link_2_label", "Contact", "Footer link 2 label", true);
        await UpsertInternalAsync("footer_link_2_url", "/contact", "Footer link 2 URL", true);
        await UpsertInternalAsync("footer_link_3_label", "Properties", "Footer link 3 label", true);
        await UpsertInternalAsync("footer_link_3_url", "/#properties", "Footer link 3 URL", true);

        await UpsertInternalAsync("about_page_title", "About Rabwah Properties", "About page title", true);

        await UpsertInternalAsync(
            "about_page_content",
            "Rabwah Properties helps property businesses manage listings, sellers, buyers, inquiries and approvals in one clean dashboard.",
            "About page content",
            true
        );

        await UpsertInternalAsync("contact_page_title", "Contact us", "Contact page title", true);

        await UpsertInternalAsync(
            "contact_page_content",
            "Contact our team for property listing support, seller verification and buyer inquiry assistance.",
            "Contact page content",
            true
        );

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

        if (settingKey == "maintenance_mode")
        {
            var lowerValue = cleanValue.ToLower();

            if (lowerValue != "true" && lowerValue != "false")
            {
                return "Maintenance mode value must be true or false.";
            }
        }

        if (settingKey == "currency" && cleanValue.Length > 10)
        {
            return "Currency value is too long.";
        }

        if (
            settingKey == "home_hero_overlay_opacity" ||
            settingKey == "home_filter_background_opacity" ||
            settingKey == "home_filter_border_opacity" ||
            settingKey == "home_filter_input_opacity"
        )
        {
            if (!int.TryParse(cleanValue, out var opacity))
            {
                return $"{settingKey} must be a number.";
            }

            if (opacity < 0 || opacity > 100)
            {
                return $"{settingKey} must be between 0 and 100.";
            }
        }

        if (settingKey == "home_filter_blur")
        {
            if (!int.TryParse(cleanValue, out var blur))
            {
                return "Search filter blur must be a number.";
            }

            if (blur < 0 || blur > 40)
            {
                return "Search filter blur must be between 0 and 40.";
            }
        }

        if (settingKey == "home_hero_text_color")
        {
            var allowed = new[] { "dark", "light" };

            if (!allowed.Contains(cleanValue.ToLower()))
            {
                return "Hero text color must be dark or light.";
            }
        }

        if (settingKey == "home_hero_alignment")
        {
            var allowed = new[] { "left", "center" };

            if (!allowed.Contains(cleanValue.ToLower()))
            {
                return "Hero alignment must be left or center.";
            }
        }

        if (settingKey == "home_hero_height")
        {
            var allowed = new[] { "small", "medium", "large" };

            if (!allowed.Contains(cleanValue.ToLower()))
            {
                return "Hero height must be small, medium or large.";
            }
        }

        if (settingKey == "home_filter_shadow" || settingKey == "home_card_shadow")
        {
            var allowed = new[] { "none", "soft", "strong" };

            if (!allowed.Contains(cleanValue.ToLower()))
            {
                return $"{settingKey} must be none, soft or strong.";
            }
        }

        if (settingKey == "home_card_radius")
        {
            var allowed = new[] { "small", "medium", "large" };

            if (!allowed.Contains(cleanValue.ToLower()))
            {
                return "Card radius must be small, medium or large.";
            }
        }

        if (
            settingKey == "home_hero_overlay_color" ||
            settingKey == "home_section_background_color"
        )
        {
            if (!string.IsNullOrWhiteSpace(cleanValue) && !cleanValue.StartsWith("#"))
            {
                return $"{settingKey} must be a hex color like #ffffff.";
            }
        }

        if (
            settingKey.EndsWith("_url") &&
            !string.IsNullOrWhiteSpace(cleanValue) &&
            !cleanValue.StartsWith("/") &&
            !cleanValue.StartsWith("http://") &&
            !cleanValue.StartsWith("https://") &&
            !cleanValue.StartsWith("#")
        )
        {
            return "URL must start with /, #, http:// or https://.";
        }

        if (
            settingKey == "home_hero_background_image" &&
            !string.IsNullOrWhiteSpace(cleanValue) &&
            !cleanValue.StartsWith("/") &&
            !cleanValue.StartsWith("http://") &&
            !cleanValue.StartsWith("https://")
        )
        {
            return "Hero background image must start with /, http:// or https://.";
        }

        if (
            settingKey == "support_email" &&
            !string.IsNullOrWhiteSpace(cleanValue) &&
            !cleanValue.Contains("@")
        )
        {
            return "Support email is not valid.";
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