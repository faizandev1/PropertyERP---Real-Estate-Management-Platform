using PropertyERP.Application.DTOs;

namespace PropertyERP.Application.Interfaces;

public interface IFavoritePropertyService
{
    Task<FavoritePropertyResponse> ToggleFavoriteAsync(
        Guid buyerUserId,
        FavoritePropertyRequest request
    );

    Task<List<FavoritePropertyResponse>> GetMyFavoritesAsync(Guid buyerUserId);
}