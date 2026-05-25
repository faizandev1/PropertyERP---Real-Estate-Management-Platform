namespace PropertyERP.Domain.Entities;

public class RecentlyViewedProperty
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid BuyerUserId { get; set; }

    public User BuyerUser { get; set; } = null!;

    public Guid PropertyId { get; set; }

    public Property Property { get; set; } = null!;

    public DateTime ViewedAt { get; set; } = DateTime.UtcNow;
}