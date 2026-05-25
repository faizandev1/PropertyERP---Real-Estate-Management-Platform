using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class SellerDashboardService : ISellerDashboardService
{
    private readonly AppDbContext _dbContext;

    public SellerDashboardService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<SellerDashboardSummaryResponse> GetSummaryAsync(Guid sellerUserId)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == sellerUserId);

        if (sellerProfile == null)
        {
            return new SellerDashboardSummaryResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        var sellerPropertyIds = await _dbContext.Properties
            .Where(x => x.SellerProfileId == sellerProfile.Id)
            .Select(x => x.Id)
            .ToListAsync();

        var totalProperties = await _dbContext.Properties
            .CountAsync(x => x.SellerProfileId == sellerProfile.Id);

        var pendingProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.ApprovalStatus == "pending");

        var approvedProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.ApprovalStatus == "approved");

        var rejectedProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.ApprovalStatus == "rejected");

        var liveProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.LiveStatus == "live");

        var inactiveProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.LiveStatus == "inactive");

        var deletedProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.LiveStatus == "deleted");

        var bookedProperties = await _dbContext.Properties
            .CountAsync(x =>
                x.SellerProfileId == sellerProfile.Id &&
                x.IsBooked);

        var totalInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x => sellerPropertyIds.Contains(x.PropertyId));

        var newInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x =>
                sellerPropertyIds.Contains(x.PropertyId) &&
                x.Status == "new");

        var contactedInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x =>
                sellerPropertyIds.Contains(x.PropertyId) &&
                x.Status == "contacted");

        var closedInquiries = await _dbContext.PropertyInquiries
            .CountAsync(x =>
                sellerPropertyIds.Contains(x.PropertyId) &&
                x.Status == "closed");

        var latestProperties = await _dbContext.Properties
            .Where(x => x.SellerProfileId == sellerProfile.Id)
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestInquiries = await _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .Where(x => sellerPropertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestPropertyIds = latestProperties.Select(x => x.Id).ToList();

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => latestPropertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return new SellerDashboardSummaryResponse
        {
            Success = true,
            Message = "Seller dashboard summary loaded successfully.",
            SellerProfileId = sellerProfile.Id,

            TotalProperties = totalProperties,
            PendingProperties = pendingProperties,
            ApprovedProperties = approvedProperties,
            RejectedProperties = rejectedProperties,
            LiveProperties = liveProperties,
            InactiveProperties = inactiveProperties,
            DeletedProperties = deletedProperties,
            BookedProperties = bookedProperties,

            TotalInquiries = totalInquiries,
            NewInquiries = newInquiries,
            ContactedInquiries = contactedInquiries,
            ClosedInquiries = closedInquiries,

            LatestProperties = latestProperties.Select(property =>
            {
                var media = mediaList
                    .Where(x => x.PropertyId == property.Id)
                    .ToList();

                return MapPropertyToResponse(property, media);
            }).ToList(),

            LatestInquiries = latestInquiries
                .Select(MapInquiryToResponse)
                .ToList()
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

    private static PropertyInquiryResponse MapInquiryToResponse(PropertyInquiry inquiry)
    {
        return new PropertyInquiryResponse
        {
            Success = true,
            InquiryId = inquiry.Id,
            PropertyId = inquiry.PropertyId,
            BuyerUserId = inquiry.BuyerUserId,
            Name = inquiry.Name,
            PhoneNumber = inquiry.PhoneNumber,
            Message = inquiry.Message ?? string.Empty,
            Status = inquiry.Status,
            CreatedAt = inquiry.CreatedAt
        };
    }
}