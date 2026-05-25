using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class HomeService : IHomeService
{
    private readonly AppDbContext _dbContext;

    public HomeService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<HomeSummaryResponse> GetSummaryAsync()
    {
        var liveQuery = _dbContext.Properties
            .Where(x =>
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false);

        var latestProperties = await liveQuery
            .OrderByDescending(x => x.CreatedAt)
            .Take(8)
            .ToListAsync();

        var featuredProperties = await liveQuery
            .OrderByDescending(x => x.Price)
            .ThenByDescending(x => x.CreatedAt)
            .Take(6)
            .ToListAsync();

        var propertyIds = latestProperties
            .Select(x => x.Id)
            .Concat(featuredProperties.Select(x => x.Id))
            .Distinct()
            .ToList();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => propertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        var propertyTypeCounts = await liveQuery
            .GroupBy(x => x.PropertyType)
            .Select(x => new HomeCountResponse
            {
                Name = x.Key,
                Count = x.Count()
            })
            .OrderByDescending(x => x.Count)
            .ToListAsync();

        var cityCounts = await liveQuery
            .GroupBy(x => x.City)
            .Select(x => new HomeCountResponse
            {
                Name = x.Key,
                Count = x.Count()
            })
            .OrderByDescending(x => x.Count)
            .ToListAsync();

        return new HomeSummaryResponse
        {
            Success = true,
            Message = "Home summary loaded successfully.",

            TotalLiveProperties = await liveQuery.CountAsync(),

            TotalForSaleProperties = await liveQuery
                .CountAsync(x => x.ListingType == "sale"),

            TotalForRentProperties = await liveQuery
                .CountAsync(x => x.ListingType == "rent"),

            TotalBookedProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.ApprovalStatus == "approved" &&
                    (x.IsBooked == true || x.LiveStatus == "booked")),

            LatestProperties = latestProperties.Select(property =>
            {
                var media = mediaList
                    .Where(x => x.PropertyId == property.Id)
                    .ToList();

                return MapPropertyToResponse(property, media);
            }).ToList(),

            FeaturedProperties = featuredProperties.Select(property =>
            {
                var media = mediaList
                    .Where(x => x.PropertyId == property.Id)
                    .ToList();

                return MapPropertyToResponse(property, media);
            }).ToList(),

            PropertyTypeCounts = propertyTypeCounts,

            CityCounts = cityCounts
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
                .Select(MapMediaToResponse)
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