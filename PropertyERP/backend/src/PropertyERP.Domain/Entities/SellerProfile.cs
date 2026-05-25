using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class SellerProfile : BaseEntity
{
    public Guid UserId { get; set; }

    public User User { get; set; } = null!;

    public string FullName { get; set; } = string.Empty;

    public string FatherName { get; set; } = string.Empty;

    public string CnicNumber { get; set; } = string.Empty;

    public string Muhalla { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string Gender { get; set; } = string.Empty;

    public string? WhatsappNumber { get; set; }

    public string? SimNumber { get; set; }

    public string VerificationStatus { get; set; } = "pending";
    // pending, approved, rejected, blocked

    public Guid? ReviewedByAdminId { get; set; }

    public DateTime? ReviewedAt { get; set; }
}