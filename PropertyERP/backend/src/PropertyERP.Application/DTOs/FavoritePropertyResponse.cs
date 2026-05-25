namespace PropertyERP.Application.DTOs;

public class FavoritePropertyResponse
{
    public bool Success { get; set; }

    public string Message { get; set; } = string.Empty;

    public Guid FavoritePropertyId { get; set; }

    public Guid BuyerUserId { get; set; }

    public Guid PropertyId { get; set; }

    public bool IsFavorite { get; set; }

    public PropertyResponse? Property { get; set; }

    public DateTime CreatedAt { get; set; }
}