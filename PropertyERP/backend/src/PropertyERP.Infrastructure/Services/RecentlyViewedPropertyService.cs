using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class RecentlyViewedPropertyService : IRecentlyViewedPropertyService
{
    private readonly AppDbContext _dbContext;

    public RecentlyViewedPropertyService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<RecentlyViewedPropertyResponse> AddRecentlyViewedAsync(
        Guid buyerUserId,
        RecentlyViewedPropertyRequest request)
    {
        if (request.PropertyId == Guid.Empty)
        {
            return new RecentlyViewedPropertyResponse
            {
                Success = false,
                Message = "Property ID is required."
            };
        }

        var buyer = await _dbContext.Users
            .FirstOrDefaultAsync(x => x.Id == buyerUserId);

        if (buyer == null)
        {
            return new RecentlyViewedPropertyResponse
            {
                Success = false,
                Message = "Buyer account not found."
            };
        }

        if (buyer.AccountType != "buyer")
        {
            return new RecentlyViewedPropertyResponse
            {
                Success = false,
                Message = "Only buyer accounts can use recently viewed properties."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live");

        if (property == null)
        {
            return new RecentlyViewedPropertyResponse
            {
                Success = false,
                Message = "Property not found or not available."
            };
        }

        var existing = await _dbContext.RecentlyViewedProperties
            .FirstOrDefaultAsync(x =>
                x.BuyerUserId == buyerUserId &&
                x.PropertyId == request.PropertyId);

        if (existing != null)
        {
            existing.ViewedAt = DateTime.UtcNow;

            _dbContext.RecentlyViewedProperties.Update(existing);
            await _dbContext.SaveChangesAsync();

            var existingMedia = await GetPropertyMediaAsync(property.Id);

            return new RecentlyViewedPropertyResponse
            {
                Success = true,
                Message = "Recently viewed property updated successfully.",
                RecentlyViewedPropertyId = existing.Id,
                BuyerUserId = existing.BuyerUserId,
                PropertyId = existing.PropertyId,
                Property = MapPropertyToResponse(property, existingMedia),
                ViewedAt = existing.ViewedAt
            };
        }

        var recentlyViewed = new RecentlyViewedProperty
        {
            BuyerUserId = buyerUserId,
            PropertyId = request.PropertyId,
            ViewedAt = DateTime.UtcNow
        };

        await _dbContext.RecentlyViewedProperties.AddAsync(recentlyViewed);
        await _dbContext.SaveChangesAsync();

        await KeepOnlyLatestLimitAsync(buyerUserId, 20);

        var media = await GetPropertyMediaAsync(property.Id);

        return new RecentlyViewedPropertyResponse
        {
            Success = true,
            Message = "Property added to recently viewed successfully.",
            RecentlyViewedPropertyId = recentlyViewed.Id,
            BuyerUserId = recentlyViewed.BuyerUserId,
            PropertyId = recentlyViewed.PropertyId,
            Property = MapPropertyToResponse(property, media),
            ViewedAt = recentlyViewed.ViewedAt
        };
    }

    public async Task<List<RecentlyViewedPropertyResponse>> GetMyRecentAsync(Guid buyerUserId)
    {
        var recentItems = await _dbContext.RecentlyViewedProperties
            .Include(x => x.Property)
            .Where(x => x.BuyerUserId == buyerUserId)
            .OrderByDescending(x => x.ViewedAt)
            .Take(20)
            .ToListAsync();

        var propertyIds = recentItems.Select(x => x.PropertyId).ToList();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => propertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return recentItems.Select(item =>
        {
            var media = mediaList
                .Where(x => x.PropertyId == item.PropertyId)
                .ToList();

            return new RecentlyViewedPropertyResponse
            {
                Success = true,
                Message = "Recently viewed property loaded successfully.",
                RecentlyViewedPropertyId = item.Id,
                BuyerUserId = item.BuyerUserId,
                PropertyId = item.PropertyId,
                Property = MapPropertyToResponse(item.Property, media),
                ViewedAt = item.ViewedAt
            };
        }).ToList();
    }

    private async Task KeepOnlyLatestLimitAsync(Guid buyerUserId, int limit)
    {
        var extraItems = await _dbContext.RecentlyViewedProperties
            .Where(x => x.BuyerUserId == buyerUserId)
            .OrderByDescending(x => x.ViewedAt)
            .Skip(limit)
            .ToListAsync();

        if (extraItems.Count > 0)
        {
            _dbContext.RecentlyViewedProperties.RemoveRange(extraItems);
            await _dbContext.SaveChangesAsync();
        }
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