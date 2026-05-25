using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class BuyerDashboardService : IBuyerDashboardService
{
    private readonly AppDbContext _dbContext;

    public BuyerDashboardService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<BuyerDashboardSummaryResponse> GetSummaryAsync(Guid buyerUserId)
    {
        var totalInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x => x.BuyerUserId == buyerUserId);

        var newInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "new");

        var contactedInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "contacted");

        var closedInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "closed");

        var totalFavoriteProperties = await _dbContext.FavoriteProperties
            .CountAsync(x => x.BuyerUserId == buyerUserId);

        var totalRecentlyViewedProperties = await _dbContext.RecentlyViewedProperties
            .CountAsync(x => x.BuyerUserId == buyerUserId);

        var latestFavorites = await _dbContext.FavoriteProperties
            .Include(x => x.Property)
            .Where(x => x.BuyerUserId == buyerUserId)
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestRecent = await _dbContext.RecentlyViewedProperties
            .Include(x => x.Property)
            .Where(x => x.BuyerUserId == buyerUserId)
            .OrderByDescending(x => x.ViewedAt)
            .Take(5)
            .ToListAsync();

        var favoritePropertyIds = latestFavorites.Select(x => x.PropertyId).ToList();
        var recentPropertyIds = latestRecent.Select(x => x.PropertyId).ToList();

        var allPropertyIds = favoritePropertyIds
            .Concat(recentPropertyIds)
            .Distinct()
            .ToList();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => allPropertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return new BuyerDashboardSummaryResponse
        {
            Success = true,
            Message = "Buyer dashboard summary loaded successfully.",
            TotalInquiries = totalInquiries,
            NewInquiries = newInquiries,
            ContactedInquiries = contactedInquiries,
            ClosedInquiries = closedInquiries,
            TotalFavoriteProperties = totalFavoriteProperties,
            TotalRecentlyViewedProperties = totalRecentlyViewedProperties,
            LatestFavoriteProperties = latestFavorites.Select(item =>
            {
                var media = mediaList
                    .Where(x => x.PropertyId == item.PropertyId)
                    .ToList();

                return new FavoritePropertyResponse
                {
                    Success = true,
                    Message = "Favorite property loaded successfully.",
                    FavoritePropertyId = item.Id,
                    BuyerUserId = item.BuyerUserId,
                    PropertyId = item.PropertyId,
                    IsFavorite = true,
                    Property = MapPropertyToResponse(item.Property, media),
                    CreatedAt = item.CreatedAt
                };
            }).ToList(),
            LatestRecentlyViewedProperties = latestRecent.Select(item =>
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
            }).ToList()
        };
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