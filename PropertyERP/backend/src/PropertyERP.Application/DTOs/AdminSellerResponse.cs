namespace PropertyERP.Application.DTOs;

public class AdminSellerResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid SellerProfileId { get; set; }

    public Guid UserId { get; set; }

    public string FullName { get; set; } = string.Empty;

    public string FatherName { get; set; } = string.Empty;

    public string CnicNumber { get; set; } = string.Empty;

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    public string VerificationStatus { get; set; } = string.Empty;

    public string UserStatus { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}