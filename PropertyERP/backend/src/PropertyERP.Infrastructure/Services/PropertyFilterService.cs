using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class PropertyFilterService : IPropertyFilterService
{
    private readonly AppDbContext _dbContext;

    public PropertyFilterService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PropertyFilterOptionsResponse> GetOptionsAsync()
    {
        var liveQuery = _dbContext.Properties
            .Where(x =>
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false);

        var cities = await liveQuery
            .Where(x => !string.IsNullOrWhiteSpace(x.City))
            .Select(x => x.City)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        var muhallas = await liveQuery
            .Where(x => !string.IsNullOrWhiteSpace(x.Muhalla))
            .Select(x => x.Muhalla)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        var propertyTypes = await liveQuery
            .Where(x => !string.IsNullOrWhiteSpace(x.PropertyType))
            .Select(x => x.PropertyType)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        var areaUnits = await liveQuery
            .Where(x => !string.IsNullOrWhiteSpace(x.AreaUnit))
            .Select(x => x.AreaUnit)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        var listingTypes = await liveQuery
            .Where(x => !string.IsNullOrWhiteSpace(x.ListingType))
            .Select(x => x.ListingType)
            .Distinct()
            .OrderBy(x => x)
            .ToListAsync();

        var minPrice = await liveQuery
            .Where(x => x.Price.HasValue)
            .MinAsync(x => (decimal?)x.Price);

        var maxPrice = await liveQuery
            .Where(x => x.Price.HasValue)
            .MaxAsync(x => (decimal?)x.Price);

        var minArea = await liveQuery
            .MinAsync(x => (decimal?)x.AreaValue);

        var maxArea = await liveQuery
            .MaxAsync(x => (decimal?)x.AreaValue);

        return new PropertyFilterOptionsResponse
        {
            Success = true,
            Message = "Property filter options loaded successfully.",
            Cities = cities,
            Muhallas = muhallas,
            PropertyTypes = propertyTypes,
            AreaUnits = areaUnits,
            ListingTypes = listingTypes,
            MinPrice = minPrice,
            MaxPrice = maxPrice,
            MinArea = minArea,
            MaxArea = maxArea
        };
    }
}