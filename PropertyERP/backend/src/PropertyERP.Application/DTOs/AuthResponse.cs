namespace PropertyERP.Application.DTOs;

public class AuthResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid? UserId { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string? Email { get; set; }

    public string Phone { get; set; } = string.Empty;

    public string AccountType { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public string? Token { get; set; }
}