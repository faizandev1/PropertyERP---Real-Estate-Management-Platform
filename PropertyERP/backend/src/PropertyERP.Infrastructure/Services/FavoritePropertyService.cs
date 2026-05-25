using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class FavoritePropertyService : IFavoritePropertyService
{
    private readonly AppDbContext _dbContext;

    public FavoritePropertyService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<FavoritePropertyResponse> ToggleFavoriteAsync(
        Guid buyerUserId,
        FavoritePropertyRequest request)
    {
        if (request.PropertyId == Guid.Empty)
        {
            return new FavoritePropertyResponse
            {
                Success = false,
                Message = "Property ID is required."
            };
        }

        var buyer = await _dbContext.Users
            .FirstOrDefaultAsync(x => x.Id == buyerUserId);

        if (buyer == null)
        {
            return new FavoritePropertyResponse
            {
                Success = false,
                Message = "Buyer account not found."
            };
        }

        if (buyer.AccountType != "buyer")
        {
            return new FavoritePropertyResponse
            {
                Success = false,
                Message = "Only buyer accounts can save favorite properties."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false);

        if (property == null)
        {
            return new FavoritePropertyResponse
            {
                Success = false,
                Message = "Property not found or not available."
            };
        }

        var existingFavorite = await _dbContext.FavoriteProperties
            .FirstOrDefaultAsync(x =>
                x.BuyerUserId == buyerUserId &&
                x.PropertyId == request.PropertyId);

        if (existingFavorite != null)
        {
            _dbContext.FavoriteProperties.Remove(existingFavorite);
            await _dbContext.SaveChangesAsync();

            return new FavoritePropertyResponse
            {
                Success = true,
                Message = "Property removed from favorites.",
                FavoritePropertyId = existingFavorite.Id,
                BuyerUserId = buyerUserId,
                PropertyId = request.PropertyId,
                IsFavorite = false,
                CreatedAt = existingFavorite.CreatedAt
            };
        }

        var favorite = new FavoriteProperty
        {
            BuyerUserId = buyerUserId,
            PropertyId = request.PropertyId
        };

        await _dbContext.FavoriteProperties.AddAsync(favorite);
        await _dbContext.SaveChangesAsync();

        var media = await GetPropertyMediaAsync(property.Id);

        return new FavoritePropertyResponse
        {
            Success = true,
            Message = "Property added to favorites.",
            FavoritePropertyId = favorite.Id,
            BuyerUserId = favorite.BuyerUserId,
            PropertyId = favorite.PropertyId,
            IsFavorite = true,
            Property = MapPropertyToResponse(property, media),
            CreatedAt = favorite.CreatedAt
        };
    }

    public async Task<List<FavoritePropertyResponse>> GetMyFavoritesAsync(Guid buyerUserId)
    {
        var favorites = await _dbContext.FavoriteProperties
            .Include(x => x.Property)
            .Where(x => x.BuyerUserId == buyerUserId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        var propertyIds = favorites.Select(x => x.PropertyId).ToList();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => propertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return favorites.Select(favorite =>
        {
            var media = mediaList
                .Where(x => x.PropertyId == favorite.PropertyId)
                .ToList();

            return new FavoritePropertyResponse
            {
                Success = true,
                Message = "Favorite property loaded successfully.",
                FavoritePropertyId = favorite.Id,
                BuyerUserId = favorite.BuyerUserId,
                PropertyId = favorite.PropertyId,
                IsFavorite = true,
                Property = MapPropertyToResponse(favorite.Property, media),
                CreatedAt = favorite.CreatedAt
            };
        }).ToList();
    }

    private async Task<List<PropertyMedia>> GetPropertyMediaAsync(Guid propertyId)
    {
        return await _dbContext.PropertyMedia
            .Where(x => x.PropertyId == propertyId)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();
    }

    private static PropertyResponse MapPropertyToResponse(
        Property property,
        List<PropertyMedia> mediaList)
    {
        return new PropertyResponse
        {
            Success = true,
            Message = "Property loaded successfully.",
            PropertyId = property.Id,
            SellerProfileId = property.SellerProfileId,
            ListingType = property.ListingType,
            PropertyType = property.PropertyType,
            Title = property.Title,
            Description = property.Description,
            Muhalla = property.Muhalla,
            City = property.City,
            AddressText = property.AddressText,
            Latitude = property.Latitude,
            Longitude = property.Longitude,
            Price = property.Price,
            HidePrice = property.HidePrice,
            AreaValue = property.AreaValue,
            AreaUnit = property.AreaUnit,
            ApprovalStatus = property.ApprovalStatus,
            LiveStatus = property.LiveStatus,
            IsBooked = property.IsBooked,
            Media = mediaList
                .Select(x => MapMediaToResponse(x))
                .ToList(),
            CreatedAt = property.CreatedAt
        };
    }

    private static PropertyMediaResponse MapMediaToResponse(PropertyMedia media)
    {
        return new PropertyMediaResponse
        {
            Success = true,
            Message = "Property media loaded successfully.",
            MediaId = media.Id,
            PropertyId = media.PropertyId,
            MediaType = media.MediaType,
            FileUrl = media.FileUrl,
            SortOrder = media.SortOrder,
            IsPrimary = media.IsPrimary
        };
    }
}