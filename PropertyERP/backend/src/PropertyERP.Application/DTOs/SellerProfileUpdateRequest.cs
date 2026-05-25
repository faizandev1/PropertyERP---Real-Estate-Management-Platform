namespace PropertyERP.Application.DTOs;

public class SellerProfileUpdateRequest
{
    public string FullName { get; set; } = string.Empty;

    public string FatherName { get; set; } = string.Empty;

    public string CnicNumber { get; set; } = string.Empty;

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    public string? WhatsappNumber { get; set; }

    public string? SimNumber { get; set; }
}