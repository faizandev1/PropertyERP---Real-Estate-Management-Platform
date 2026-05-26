using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class PropertyService : IPropertyService
{
    private readonly AppDbContext _dbContext;
    private readonly INotificationService _notificationService;

    public PropertyService(
        AppDbContext dbContext,
        INotificationService notificationService)
    {
        _dbContext = dbContext;
        _notificationService = notificationService;
    }

    public async Task<PropertyResponse> CreatePropertyAsync(Guid userId, PropertyCreateRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        if (sellerProfile.VerificationStatus != "approved" || sellerProfile.User.Status != "active")
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller account is not approved yet."
            };
        }

        var validationMessage = ValidatePropertyData(
            request.ListingType,
            request.PropertyType,
            request.Title,
            request.Muhalla,
            request.City,
            request.AreaValue,
            request.AreaUnit
        );

        if (!string.IsNullOrWhiteSpace(validationMessage))
        {
            return new PropertyResponse
            {
                Success = false,
                Message = validationMessage
            };
        }

        var property = new Property
        {
            SellerProfileId = sellerProfile.Id,
            ListingType = request.ListingType.Trim().ToLower(),
            PropertyType = request.PropertyType.Trim().ToLower(),
            Title = request.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Muhalla = request.Muhalla.Trim(),
            City = request.City.Trim(),
            AddressText = string.IsNullOrWhiteSpace(request.AddressText) ? null : request.AddressText.Trim(),
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Price = request.Price,
            HidePrice = request.HidePrice,
            AreaValue = request.AreaValue,
            AreaUnit = request.AreaUnit.Trim().ToLower(),
            Bedrooms = request.Bedrooms,
            Washrooms = request.Washrooms,
            Kitchens = request.Kitchens,
            Lounges = request.Lounges,
            Garages = request.Garages,
            Floors = request.Floors,
            ApprovalStatus = "pending",
            LiveStatus = "inactive",
            IsBooked = false
        };

        await _dbContext.Properties.AddAsync(property);
        await _dbContext.SaveChangesAsync();

        var contact = new PropertyContact
        {
            PropertyId = property.Id,
            WhatsappNumber = string.IsNullOrWhiteSpace(request.WhatsappNumber) ? null : request.WhatsappNumber.Trim(),
            PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber) ? null : request.PhoneNumber.Trim(),
            ShowAfterLogin = true
        };

        await _dbContext.PropertyContacts.AddAsync(contact);
        await _dbContext.SaveChangesAsync();

        await NotifyAdminsForNewPropertyAsync(property, sellerProfile);

        return MapToResponse(
            property,
            contact,
            new List<PropertyMedia>(),
            true,
            "Property submitted successfully. Waiting for admin approval.",
            true
        );
    }

    public async Task<PropertyResponse> UpdatePropertyAsync(Guid userId, PropertyUpdateRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.SellerProfileId == sellerProfile.Id);

        if (property == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property not found or you do not have permission."
            };
        }

        if (property.IsBooked || property.LiveStatus == "booked")
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Booked property cannot be edited. Mark it live again first."
            };
        }

        var validationMessage = ValidatePropertyData(
            request.ListingType,
            request.PropertyType,
            request.Title,
            request.Muhalla,
            request.City,
            request.AreaValue,
            request.AreaUnit
        );

        if (!string.IsNullOrWhiteSpace(validationMessage))
        {
            return new PropertyResponse
            {
                Success = false,
                Message = validationMessage
            };
        }

        property.ListingType = request.ListingType.Trim().ToLower();
        property.PropertyType = request.PropertyType.Trim().ToLower();
        property.Title = request.Title.Trim();
        property.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        property.Muhalla = request.Muhalla.Trim();
        property.City = request.City.Trim();
        property.AddressText = string.IsNullOrWhiteSpace(request.AddressText) ? null : request.AddressText.Trim();
        property.Latitude = request.Latitude;
        property.Longitude = request.Longitude;
        property.Price = request.Price;
        property.HidePrice = request.HidePrice;
        property.AreaValue = request.AreaValue;
        property.AreaUnit = request.AreaUnit.Trim().ToLower();
        property.Bedrooms = request.Bedrooms;
        property.Washrooms = request.Washrooms;
        property.Kitchens = request.Kitchens;
        property.Lounges = request.Lounges;
        property.Garages = request.Garages;
        property.Floors = request.Floors;

        property.ApprovalStatus = "pending";
        property.LiveStatus = "inactive";
        property.ReviewedByAdminId = null;
        property.ReviewedAt = null;
        property.PublishedAt = null;
        property.UpdatedAt = DateTime.UtcNow;

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        if (contact == null)
        {
            contact = new PropertyContact
            {
                PropertyId = property.Id,
                ShowAfterLogin = true
            };

            await _dbContext.PropertyContacts.AddAsync(contact);
        }

        contact.WhatsappNumber = string.IsNullOrWhiteSpace(request.WhatsappNumber)
            ? null
            : request.WhatsappNumber.Trim();

        contact.PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber)
            ? null
            : request.PhoneNumber.Trim();

        contact.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await NotifyAdminsForUpdatedPropertyAsync(property, sellerProfile);

        var media = await GetMediaEntitiesAsync(property.Id);

        return MapToResponse(
            property,
            contact,
            media,
            true,
            "Property updated successfully. Waiting for admin approval again.",
            true
        );
    }

    public async Task<PropertyResponse> DeletePropertyAsync(Guid userId, PropertyDeleteRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.SellerProfileId == sellerProfile.Id);

        if (property == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property not found or you do not have permission."
            };
        }

        if (property.ApprovalStatus == "deleted")
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property is already deleted."
            };
        }

        property.ApprovalStatus = "deleted";
        property.LiveStatus = "inactive";
        property.IsBooked = false;
        property.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        var media = await GetMediaEntitiesAsync(property.Id);

        return MapToResponse(
            property,
            contact,
            media,
            true,
            "Property deleted successfully.",
            true
        );
    }

    public async Task<List<PropertyResponse>> GetMyPropertiesAsync(Guid userId)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new List<PropertyResponse>();
        }

        var properties = await _dbContext.Properties
            .Where(x => x.SellerProfileId == sellerProfile.Id)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        var propertyIds = properties.Select(x => x.Id).ToList();

        var contacts = await _dbContext.PropertyContacts
            .Where(x => propertyIds.Contains(x.PropertyId))
            .ToListAsync();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => propertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return properties.Select(property =>
        {
            var contact = contacts.FirstOrDefault(x => x.PropertyId == property.Id);
            var media = mediaList.Where(x => x.PropertyId == property.Id).ToList();

            return MapToResponse(
                property,
                contact,
                media,
                true,
                "Property loaded successfully.",
                true
            );
        }).ToList();
    }

    public async Task<PropertyResponse> GetMyPropertyDetailAsync(Guid userId, Guid propertyId)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == propertyId &&
                x.SellerProfileId == sellerProfile.Id);

        if (property == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property not found or you do not have permission."
            };
        }

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        var media = await GetMediaEntitiesAsync(property.Id);

        return MapToResponse(
            property,
            contact,
            media,
            true,
            "Property detail loaded successfully.",
            true
        );
    }

    public async Task<PropertySearchResponse> GetLivePropertiesAsync(PropertySearchRequest request, bool includeContact)
    {
        var query = _dbContext.Properties
            .Where(x =>
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.ListingType))
        {
            var listingType = request.ListingType.Trim().ToLower();
            query = query.Where(x => x.ListingType == listingType);
        }

        if (!string.IsNullOrWhiteSpace(request.PropertyType))
        {
            var propertyType = request.PropertyType.Trim().ToLower();
            query = query.Where(x => x.PropertyType == propertyType);
        }

        if (!string.IsNullOrWhiteSpace(request.Muhalla))
        {
            var muhalla = request.Muhalla.Trim().ToLower();
            query = query.Where(x => x.Muhalla.ToLower().Contains(muhalla));
        }

        if (!string.IsNullOrWhiteSpace(request.City))
        {
            var city = request.City.Trim().ToLower();
            query = query.Where(x => x.City.ToLower().Contains(city));
        }

        if (request.MinPrice.HasValue)
        {
            query = query.Where(x =>
                x.Price.HasValue &&
                x.Price.Value >= request.MinPrice.Value);
        }

        if (request.MaxPrice.HasValue)
        {
            query = query.Where(x =>
                x.Price.HasValue &&
                x.Price.Value <= request.MaxPrice.Value);
        }

        if (request.MinArea.HasValue)
        {
            query = query.Where(x => x.AreaValue >= request.MinArea.Value);
        }

        if (request.MaxArea.HasValue)
        {
            query = query.Where(x => x.AreaValue <= request.MaxArea.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.AreaUnit))
        {
            var areaUnit = request.AreaUnit.Trim().ToLower();
            query = query.Where(x => x.AreaUnit == areaUnit);
        }

        var page = request.Page <= 0 ? 1 : request.Page;
        var pageSize = request.PageSize <= 0 ? 10 : request.PageSize;

        if (pageSize > 100)
        {
            pageSize = 100;
        }

        var hasNearLocation =
            request.NearLatitude.HasValue &&
            request.NearLongitude.HasValue;

        List<Property> properties;
        int totalRecords;

        if (hasNearLocation)
        {
            var radiusKm = request.RadiusKm.HasValue && request.RadiusKm.Value > 0
                ? request.RadiusKm.Value
                : 5;

            var nearLatitude = request.NearLatitude!.Value;
            var nearLongitude = request.NearLongitude!.Value;

            var candidates = await query
                .Where(x => x.Latitude.HasValue && x.Longitude.HasValue)
                .ToListAsync();

            var nearbyProperties = candidates
                .Select(property => new
                {
                    Property = property,
                    DistanceKm = CalculateDistanceKm(
                        nearLatitude,
                        nearLongitude,
                        property.Latitude!.Value,
                        property.Longitude!.Value
                    )
                })
                .Where(x => x.DistanceKm <= (double)radiusKm)
                .OrderBy(x => x.DistanceKm)
                .ThenByDescending(x => x.Property.PublishedAt)
                .ThenByDescending(x => x.Property.CreatedAt)
                .ToList();

            totalRecords = nearbyProperties.Count;

            properties = nearbyProperties
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => x.Property)
                .ToList();
        }
        else
        {
            totalRecords = await query.CountAsync();

            var sortBy = string.IsNullOrWhiteSpace(request.SortBy)
                ? "newest"
                : request.SortBy.Trim().ToLower();

            query = sortBy switch
            {
                "price_asc" or "price_low" => query
                    .OrderBy(x => x.Price ?? decimal.MaxValue)
                    .ThenByDescending(x => x.PublishedAt)
                    .ThenByDescending(x => x.CreatedAt),

                "price_desc" or "price_high" => query
                    .OrderByDescending(x => x.Price ?? 0)
                    .ThenByDescending(x => x.PublishedAt)
                    .ThenByDescending(x => x.CreatedAt),

                "area_asc" => query
                    .OrderBy(x => x.AreaValue)
                    .ThenByDescending(x => x.PublishedAt)
                    .ThenByDescending(x => x.CreatedAt),

                "area_desc" or "area_high" => query
                    .OrderByDescending(x => x.AreaValue)
                    .ThenByDescending(x => x.PublishedAt)
                    .ThenByDescending(x => x.CreatedAt),

                "oldest" => query
                    .OrderBy(x => x.PublishedAt)
                    .ThenBy(x => x.CreatedAt),

                _ => query
                    .OrderByDescending(x => x.PublishedAt)
                    .ThenByDescending(x => x.CreatedAt)
            };

            properties = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        var totalPages = totalRecords == 0
            ? 0
            : (int)Math.Ceiling(totalRecords / (double)pageSize);

        var propertyIds = properties.Select(x => x.Id).ToList();

        var contacts = await _dbContext.PropertyContacts
            .Where(x => propertyIds.Contains(x.PropertyId))
            .ToListAsync();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => propertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        var items = properties.Select(property =>
        {
            var contact = contacts.FirstOrDefault(x => x.PropertyId == property.Id);
            var media = mediaList.Where(x => x.PropertyId == property.Id).ToList();

            return MapToResponse(
                property,
                contact,
                media,
                true,
                hasNearLocation
                    ? "Nearby property loaded successfully."
                    : "Property loaded successfully.",
                includeContact
            );
        }).ToList();

        return new PropertySearchResponse
        {
            Success = true,
            Message = hasNearLocation
                ? "Nearby properties loaded successfully."
                : "Properties loaded successfully.",
            TotalRecords = totalRecords,
            Page = page,
            PageSize = pageSize,
            TotalPages = totalPages,
            Items = items
        };
    }

    public async Task<PropertyResponse> GetLivePropertyDetailAsync(Guid propertyId, bool includeContact)
    {
        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == propertyId &&
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false);

        if (property == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property not found or not available."
            };
        }

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        var media = await GetMediaEntitiesAsync(property.Id);

        return MapToResponse(
            property,
            contact,
            media,
            true,
            "Property detail loaded successfully.",
            includeContact
        );
    }

    public async Task<PropertyResponse> ToggleBookedAsync(Guid userId, PropertyBookedRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.SellerProfileId == sellerProfile.Id);

        if (property == null)
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Property not found or you do not have permission."
            };
        }

        if (property.ApprovalStatus != "approved")
        {
            return new PropertyResponse
            {
                Success = false,
                Message = "Only approved properties can be marked booked."
            };
        }

        property.IsBooked = request.IsBooked;
        property.LiveStatus = request.IsBooked ? "booked" : "live";
        property.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        var media = await GetMediaEntitiesAsync(property.Id);

        return MapToResponse(
            property,
            contact,
            media,
            true,
            request.IsBooked ? "Property marked as booked." : "Property marked as live again.",
            true
        );
    }

    public async Task<PropertyMediaResponse> AddPropertyMediaAsync(Guid userId, PropertyMediaRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var property = await _dbContext.Properties
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.SellerProfileId == sellerProfile.Id);

        if (property == null)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Property not found or you do not have permission."
            };
        }

        var mediaType = request.MediaType.Trim().ToLower();

        if (mediaType != "image" && mediaType != "video")
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Media type must be image or video."
            };
        }

        if (string.IsNullOrWhiteSpace(request.FileUrl))
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "File URL is required."
            };
        }

        var imageCount = await _dbContext.PropertyMedia
            .CountAsync(x => x.PropertyId == request.PropertyId && x.MediaType == "image");

        var videoCount = await _dbContext.PropertyMedia
            .CountAsync(x => x.PropertyId == request.PropertyId && x.MediaType == "video");

        if (mediaType == "image" && imageCount >= 4)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Maximum 4 images are allowed."
            };
        }

        if (mediaType == "video" && videoCount >= 1)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Maximum 1 video is allowed."
            };
        }

        if (request.IsPrimary)
        {
            var oldPrimaryMedia = await _dbContext.PropertyMedia
                .Where(x => x.PropertyId == request.PropertyId && x.IsPrimary)
                .ToListAsync();

            foreach (var item in oldPrimaryMedia)
            {
                item.IsPrimary = false;
            }
        }

        var media = new PropertyMedia
        {
            PropertyId = request.PropertyId,
            MediaType = mediaType,
            FileUrl = request.FileUrl.Trim(),
            SortOrder = request.SortOrder,
            IsPrimary = request.IsPrimary
        };

        await _dbContext.PropertyMedia.AddAsync(media);
        await _dbContext.SaveChangesAsync();

        return MapMediaToResponse(media, true, "Property media added successfully.");
    }

    public async Task<List<PropertyMediaResponse>> GetPropertyMediaAsync(Guid propertyId)
    {
        var mediaList = await GetMediaEntitiesAsync(propertyId);

        return mediaList
            .Select(x => MapMediaToResponse(x, true, "Property media loaded successfully."))
            .ToList();
    }

    public async Task<PropertyMediaResponse> DeletePropertyMediaAsync(
        Guid userId,
        DeletePropertyMediaRequest request,
        string webRootPath)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var media = await _dbContext.PropertyMedia
            .Include(x => x.Property)
            .FirstOrDefaultAsync(x => x.Id == request.MediaId);

        if (media == null)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "Media not found."
            };
        }

        if (media.Property.SellerProfileId != sellerProfile.Id)
        {
            return new PropertyMediaResponse
            {
                Success = false,
                Message = "You do not have permission to delete this media."
            };
        }

        var response = MapMediaToResponse(
            media,
            true,
            "Property media deleted successfully."
        );

        DeleteLocalFileIfExists(media.FileUrl, webRootPath);

        _dbContext.PropertyMedia.Remove(media);
        await _dbContext.SaveChangesAsync();

        return response;
    }

    private async Task NotifyAdminsForNewPropertyAsync(
        Property property,
        SellerProfile sellerProfile)
    {
        var adminUserIds = await _dbContext.Users
            .Where(x =>
                x.AccountType == "admin" &&
                x.Status == "active")
            .Select(x => x.Id)
            .ToListAsync();

        foreach (var adminUserId in adminUserIds)
        {
            await _notificationService.CreateNotificationAsync(
                adminUserId,
                "New property submitted",
                $"Seller {sellerProfile.FullName} submitted a new property: {property.Title}.",
                "property_submitted",
                property.Id,
                "property"
            );
        }
    }

    private async Task NotifyAdminsForUpdatedPropertyAsync(
        Property property,
        SellerProfile sellerProfile)
    {
        var adminUserIds = await _dbContext.Users
            .Where(x =>
                x.AccountType == "admin" &&
                x.Status == "active")
            .Select(x => x.Id)
            .ToListAsync();

        foreach (var adminUserId in adminUserIds)
        {
            await _notificationService.CreateNotificationAsync(
                adminUserId,
                "Property updated for review",
                $"Seller {sellerProfile.FullName} updated property: {property.Title}. Please review again.",
                "property_updated",
                property.Id,
                "property"
            );
        }
    }

    private async Task<List<PropertyMedia>> GetMediaEntitiesAsync(Guid propertyId)
    {
        return await _dbContext.PropertyMedia
            .Where(x => x.PropertyId == propertyId)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();
    }

    private static string? ValidatePropertyData(
        string listingType,
        string propertyType,
        string title,
        string muhalla,
        string city,
        decimal areaValue,
        string areaUnit)
    {
        if (string.IsNullOrWhiteSpace(listingType) ||
            string.IsNullOrWhiteSpace(propertyType) ||
            string.IsNullOrWhiteSpace(title) ||
            string.IsNullOrWhiteSpace(muhalla) ||
            string.IsNullOrWhiteSpace(city) ||
            areaValue <= 0 ||
            string.IsNullOrWhiteSpace(areaUnit))
        {
            return "Required property details are missing.";
        }

        var cleanListingType = listingType.Trim().ToLower();

        if (cleanListingType != "sell" && cleanListingType != "rent")
        {
            return "Listing type must be sell or rent.";
        }

        return null;
    }

    private static double CalculateDistanceKm(
        decimal nearLatitude,
        decimal nearLongitude,
        decimal propertyLatitude,
        decimal propertyLongitude)
    {
        const double earthRadiusKm = 6371;

        var userLatRadians = ToRadians((double)nearLatitude);
        var userLngRadians = ToRadians((double)nearLongitude);
        var propertyLatRadians = ToRadians((double)propertyLatitude);
        var propertyLngRadians = ToRadians((double)propertyLongitude);

        var latitudeDifference = propertyLatRadians - userLatRadians;
        var longitudeDifference = propertyLngRadians - userLngRadians;

        var a =
            Math.Sin(latitudeDifference / 2) * Math.Sin(latitudeDifference / 2) +
            Math.Cos(userLatRadians) *
            Math.Cos(propertyLatRadians) *
            Math.Sin(longitudeDifference / 2) *
            Math.Sin(longitudeDifference / 2);

        var c = 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));

        return earthRadiusKm * c;
    }

    private static double ToRadians(double degrees)
    {
        return degrees * Math.PI / 180;
    }

    private static void DeleteLocalFileIfExists(string fileUrl, string webRootPath)
    {
        if (string.IsNullOrWhiteSpace(fileUrl))
        {
            return;
        }

        if (!fileUrl.Contains("/uploads/properties/"))
        {
            return;
        }

        var fileName = fileUrl.Split("/uploads/properties/").LastOrDefault();

        if (string.IsNullOrWhiteSpace(fileName))
        {
            return;
        }

        var filePath = Path.Combine(
            webRootPath,
            "uploads",
            "properties",
            fileName
        );

        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }

    private static PropertyResponse MapToResponse(
        Property property,
        PropertyContact? contact,
        List<PropertyMedia> mediaList,
        bool success,
        string message,
        bool includeContact)
    {
        return new PropertyResponse
        {
            Success = success,
            Message = message,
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
            Bedrooms = property.Bedrooms,
            Washrooms = property.Washrooms,
            Kitchens = property.Kitchens,
            Lounges = property.Lounges,
            Garages = property.Garages,
            Floors = property.Floors,
            ApprovalStatus = property.ApprovalStatus,
            LiveStatus = property.LiveStatus,
            IsBooked = property.IsBooked,
            WhatsappNumber = includeContact ? contact?.WhatsappNumber : null,
            PhoneNumber = includeContact ? contact?.PhoneNumber : null,
            Media = mediaList
                .Select(x => MapMediaToResponse(x, true, "Property media loaded successfully."))
                .ToList(),
            CreatedAt = property.CreatedAt
        };
    }

    private static PropertyMediaResponse MapMediaToResponse(
        PropertyMedia media,
        bool success,
        string message)
    {
        return new PropertyMediaResponse
        {
            Success = success,
            Message = message,
            MediaId = media.Id,
            PropertyId = media.PropertyId,
            MediaType = media.MediaType,
            FileUrl = media.FileUrl,
            SortOrder = media.SortOrder,
            IsPrimary = media.IsPrimary
        };
    }
}