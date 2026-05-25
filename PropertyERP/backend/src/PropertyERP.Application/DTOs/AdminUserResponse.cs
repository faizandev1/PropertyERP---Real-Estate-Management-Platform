namespace PropertyERP.Application.DTOs;

public class AdminUserResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid UserId { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string Phone { get; set; } = string.Empty;

    public string AccountType { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public string LanguagePreference { get; set; } = string.Empty;

    public string CurrencyPreference { get; set; } = string.Empty;

    public string AreaUnitPreference { get; set; } = string.Empty;

    public string ThemePreference { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}