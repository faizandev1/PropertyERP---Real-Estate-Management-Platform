using PropertyERP.Domain.Common;

namespace PropertyERP.Domain.Entities;

public class PropertyMedia : BaseEntity
{
    public Guid PropertyId { get; set; }

    public Property Property { get; set; } = null!;

    public string MediaType { get; set; } = string.Empty;
    // image, video

    public string FileUrl { get; set; } = string.Empty;

    public int SortOrder { get; set; } = 0;

    public bool IsPrimary { get; set; } = false;
}