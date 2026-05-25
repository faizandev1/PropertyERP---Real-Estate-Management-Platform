namespace PropertyERP.Domain.Entities;

public class FavoriteProperty
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid BuyerUserId { get; set; }

    public User BuyerUser { get; set; } = null!;

    public Guid PropertyId { get; set; }

    public Property Property { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}