namespace PropertyERP.Application.DTOs;

public class LoginRequest
{
    public string PhoneOrEmail { get; set; } = string.Empty;

    public string Password { get; set; } = string.Empty;
}