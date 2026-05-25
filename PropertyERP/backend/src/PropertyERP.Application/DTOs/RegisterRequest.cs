namespace PropertyERP.Application.DTOs;

public class RegisterRequest
{
    public string FullName { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string Phone { get; set; } = string.Empty;

    public string Password { get; set; } = string.Empty;

    public string AccountType { get; set; } = "buyer";
}