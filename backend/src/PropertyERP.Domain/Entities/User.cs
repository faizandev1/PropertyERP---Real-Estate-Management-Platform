using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class User : BaseEntity
{
    public string FullName { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string Phone { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public string? ProfileImageUrl { get; set; }

    public string AccountType { get; set; } = "buyer";
    // buyer, seller, admin, staff

    public string Status { get; set; } = "active";
    // active, pending, blocked

    public string LanguagePreference { get; set; } = "en";

    public string CurrencyPreference { get; set; } = "PKR";

    public string AreaUnitPreference { get; set; } = "marla";

    public string ThemePreference { get; set; } = "light";
}