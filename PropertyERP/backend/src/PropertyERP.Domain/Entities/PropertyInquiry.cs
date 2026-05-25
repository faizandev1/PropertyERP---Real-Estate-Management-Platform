using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class PropertyInquiry : BaseEntity
{
    public Guid PropertyId { get; set; }

    public Property Property { get; set; } = null!;

    public Guid? BuyerUserId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string? Message { get; set; }

    public string Status { get; set; } = "new";
    // new, contacted, closed
}