using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class PropertyContact : BaseEntity
{
    public Guid PropertyId { get; set; }

    public Property Property { get; set; } = null!;

    public string? WhatsappNumber { get; set; }

    public string? PhoneNumber { get; set; }

    public bool ShowAfterLogin { get; set; } = true;
}