using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class AdminService : IAdminService
{
    private readonly AppDbContext _dbContext;
    private readonly INotificationService _notificationService;

    public AdminService(
        AppDbContext dbContext,
        INotificationService notificationService)
    {
        _dbContext = dbContext;
        _notificationService = notificationService;
    }

    public async Task<AdminDashboardStatsResponse> GetDashboardStatsAsync()
    {
        var todayStart = DateTime.UtcNow.Date;
        var tomorrowStart = todayStart.AddDays(1);

        var latestUsers = await _dbContext.Users
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestSellers = await _dbContext.SellerProfiles
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestProperties = await _dbContext.Properties
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        var latestPropertyIds = latestProperties
            .Select(x => x.Id)
            .ToList();

        var latestPropertyMedia = await _dbContext.PropertyMedia
            .Where(x => latestPropertyIds.Contains(x.PropertyId))
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        var latestInquiries = await _dbContext.PropertyInquiries
            .OrderByDescending(x => x.CreatedAt)
            .Take(5)
            .ToListAsync();

        return new AdminDashboardStatsResponse
        {
            TotalUsers = await _dbContext.Users.CountAsync(),
            TotalBuyers = await _dbContext.Users.CountAsync(x => x.AccountType == "buyer"),
            TotalSellers = await _dbContext.Users.CountAsync(x => x.AccountType == "seller"),
            TodayUsers = await _dbContext.Users.CountAsync(x =>
                x.CreatedAt >= todayStart &&
                x.CreatedAt < tomorrowStart),

            PendingSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "pending"),
            ApprovedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "approved"),
            RejectedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "rejected"),
            BlockedSellers = await _dbContext.SellerProfiles.CountAsync(x => x.VerificationStatus == "blocked"),

            TotalProperties = await _dbContext.Properties.CountAsync(),
            PendingProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "pending"),
            ApprovedProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "approved"),
            RejectedProperties = await _dbContext.Properties.CountAsync(x => x.ApprovalStatus == "rejected"),
            DeletedProperties = await _dbContext.Properties.CountAsync(x =>
                x.ApprovalStatus == "deleted" ||
                x.LiveStatus == "deleted"),
            LiveProperties = await _dbContext.Properties.CountAsync(x =>
                x.LiveStatus == "live" &&
                x.IsBooked == false),
            InactiveProperties = await _dbContext.Properties.CountAsync(x => x.LiveStatus == "inactive"),
            BookedProperties = await _dbContext.Properties.CountAsync(x =>
                x.IsBooked == true ||
                x.LiveStatus == "booked"),
            TodayProperties = await _dbContext.Properties.CountAsync(x =>
                x.CreatedAt >= todayStart &&
                x.CreatedAt < tomorrowStart),

            TotalVisitorEvents = await _dbContext.VisitorEvents.CountAsync(),
            PageViews = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "page_view"),
            PropertyClicks = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "property_click"),
            SearchEvents = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "search"),
            ContactClicks = await _dbContext.VisitorEvents.CountAsync(x => x.EventType == "contact_click"),

            TotalInquiries = await _dbContext.PropertyInquiries.CountAsync(),
            NewInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "new"),
            ContactedInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "contacted"),
            ClosedInquiries = await _dbContext.PropertyInquiries.CountAsync(x => x.Status == "closed"),
            TodayInquiries = await _dbContext.PropertyInquiries.CountAsync(x =>
                x.CreatedAt >= todayStart &&
                x.CreatedAt < tomorrowStart),

            LatestUsers = latestUsers
                .Select(MapLatestUserToResponse)
                .ToList(),

            LatestSellers = latestSellers
                .Select(MapLatestSellerToResponse)
                .ToList(),

            LatestProperties = latestProperties.Select(property =>
            {
                var media = latestPropertyMedia
                    .Where(x => x.PropertyId == property.Id)
                    .ToList();

                return MapPropertyToPropertyResponse(property, media);
            }).ToList(),

            LatestInquiries = latestInquiries
                .Select(MapInquiryToResponse)
                .ToList()
        };
    }

    public async Task<List<AdminUserResponse>> GetUsersAsync(string? accountType)
    {
        var query = _dbContext.Users.AsQueryable();

        if (!string.IsNullOrWhiteSpace(accountType))
        {
            var cleanAccountType = accountType.Trim().ToLower();
            query = query.Where(x => x.AccountType == cleanAccountType);
        }

        var users = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return users.Select(MapUserToResponse).ToList();
    }

    public async Task<AdminUserResponse> BlockUserAsync(Guid userId)
    {
        var user = await _dbContext.Users.FirstOrDefaultAsync(x => x.Id == userId);

        if (user == null)
        {
            return new AdminUserResponse
            {
                Success = false,
                Message = "User not found."
            };
        }

        user.Status = "blocked";
        user.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        var response = MapUserToResponse(user);
        response.Success = true;
        response.Message = "User blocked successfully.";

        return response;
    }

    public async Task<AdminUserResponse> UnblockUserAsync(Guid userId)
    {
        var user = await _dbContext.Users.FirstOrDefaultAsync(x => x.Id == userId);

        if (user == null)
        {
            return new AdminUserResponse
            {
                Success = false,
                Message = "User not found."
            };
        }

        user.Status = "active";
        user.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        var response = MapUserToResponse(user);
        response.Success = true;
        response.Message = "User unblocked successfully.";

        return response;
    }

    public async Task<List<AdminSellerResponse>> GetSellersAsync(string? verificationStatus)
    {
        var query = _dbContext.SellerProfiles
            .Include(x => x.User)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(verificationStatus))
        {
            var cleanStatus = verificationStatus.Trim().ToLower();
            query = query.Where(x => x.VerificationStatus == cleanStatus);
        }

        var sellers = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return sellers.Select(MapSellerToResponse).ToList();
    }

    public async Task<List<AdminSellerResponse>> GetPendingSellersAsync()
    {
        var sellers = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .Where(x => x.VerificationStatus == "pending")
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return sellers.Select(MapSellerToResponse).ToList();
    }

    public async Task<AdminSellerResponse> GetSellerDetailAsync(Guid sellerProfileId)
    {
        var seller = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == sellerProfileId);

        if (seller == null)
        {
            return new AdminSellerResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        return MapSellerToResponse(seller);
    }

    public async Task<AdminSellerResponse> ApproveSellerAsync(Guid adminUserId, AdminSellerActionRequest request)
    {
        var seller = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == request.SellerProfileId);

        if (seller == null)
        {
            return new AdminSellerResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        seller.VerificationStatus = "approved";
        seller.ReviewedByAdminId = adminUserId;
        seller.ReviewedAt = DateTime.UtcNow;
        seller.UpdatedAt = DateTime.UtcNow;

        seller.User.Status = "active";
        seller.User.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            seller.UserId,
            "Seller profile approved",
            "Your seller profile has been approved. You can now create property listings.",
            "seller_approved",
            seller.Id,
            "seller_profile"
        );

        var response = MapSellerToResponse(seller);
        response.Success = true;
        response.Message = "Seller approved successfully.";

        return response;
    }

    public async Task<AdminSellerResponse> RejectSellerAsync(Guid adminUserId, AdminSellerActionRequest request)
    {
        var seller = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == request.SellerProfileId);

        if (seller == null)
        {
            return new AdminSellerResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        seller.VerificationStatus = "rejected";
        seller.ReviewedByAdminId = adminUserId;
        seller.ReviewedAt = DateTime.UtcNow;
        seller.UpdatedAt = DateTime.UtcNow;

        seller.User.Status = "rejected";
        seller.User.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            seller.UserId,
            "Seller profile rejected",
            "Your seller profile has been rejected. Please contact support or update your details.",
            "seller_rejected",
            seller.Id,
            "seller_profile"
        );

        var response = MapSellerToResponse(seller);
        response.Success = true;
        response.Message = "Seller rejected successfully.";

        return response;
    }

    public async Task<AdminSellerResponse> BlockSellerAsync(Guid adminUserId, AdminSellerActionRequest request)
    {
        var seller = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.Id == request.SellerProfileId);

        if (seller == null)
        {
            return new AdminSellerResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        seller.VerificationStatus = "blocked";
        seller.ReviewedByAdminId = adminUserId;
        seller.ReviewedAt = DateTime.UtcNow;
        seller.UpdatedAt = DateTime.UtcNow;

        seller.User.Status = "blocked";
        seller.User.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            seller.UserId,
            "Seller account blocked",
            "Your seller account has been blocked by admin.",
            "seller_blocked",
            seller.Id,
            "seller_profile"
        );

        var response = MapSellerToResponse(seller);
        response.Success = true;
        response.Message = "Seller blocked successfully.";

        return response;
    }

    public async Task<List<AdminPropertyResponse>> GetPropertiesAsync(
        string? approvalStatus,
        string? liveStatus,
        Guid? sellerProfileId,
        string? city,
        string? muhalla,
        string? propertyType)
    {
        var query = _dbContext.Properties
            .Include(x => x.SellerProfile)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(approvalStatus))
        {
            var cleanApprovalStatus = approvalStatus.Trim().ToLower();
            query = query.Where(x => x.ApprovalStatus == cleanApprovalStatus);
        }

        if (!string.IsNullOrWhiteSpace(liveStatus))
        {
            var cleanLiveStatus = liveStatus.Trim().ToLower();
            query = query.Where(x => x.LiveStatus == cleanLiveStatus);
        }

        if (sellerProfileId.HasValue && sellerProfileId.Value != Guid.Empty)
        {
            query = query.Where(x => x.SellerProfileId == sellerProfileId.Value);
        }

        if (!string.IsNullOrWhiteSpace(city))
        {
            var cleanCity = city.Trim().ToLower();
            query = query.Where(x => x.City.ToLower().Contains(cleanCity));
        }

        if (!string.IsNullOrWhiteSpace(muhalla))
        {
            var cleanMuhalla = muhalla.Trim().ToLower();
            query = query.Where(x => x.Muhalla.ToLower().Contains(cleanMuhalla));
        }

        if (!string.IsNullOrWhiteSpace(propertyType))
        {
            var cleanPropertyType = propertyType.Trim().ToLower();
            query = query.Where(x => x.PropertyType == cleanPropertyType);
        }

        var properties = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return properties.Select(MapPropertyToResponse).ToList();
    }

    public async Task<AdminPropertyDetailResponse> GetPropertyDetailAsync(Guid propertyId)
    {
        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x => x.Id == propertyId);

        if (property == null)
        {
            return new AdminPropertyDetailResponse
            {
                Success = false,
                Message = "Property not found."
            };
        }

        var contact = await _dbContext.PropertyContacts
            .FirstOrDefaultAsync(x => x.PropertyId == property.Id);

        var media = await _dbContext.PropertyMedia
            .Where(x => x.PropertyId == property.Id)
            .OrderByDescending(x => x.IsPrimary)
            .ThenBy(x => x.SortOrder)
            .ThenBy(x => x.CreatedAt)
            .ToListAsync();

        return MapPropertyDetailToResponse(property, contact, media);
    }

    public async Task<List<AdminPropertyResponse>> GetPendingPropertiesAsync()
    {
        var properties = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .Where(x => x.ApprovalStatus == "pending")
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return properties.Select(MapPropertyToResponse).ToList();
    }

    public async Task<AdminPropertyResponse> ApprovePropertyAsync(Guid adminUserId, AdminPropertyActionRequest request)
    {
        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x => x.Id == request.PropertyId);

        if (property == null)
        {
            return new AdminPropertyResponse
            {
                Success = false,
                Message = "Property not found."
            };
        }

        property.ApprovalStatus = "approved";
        property.LiveStatus = "live";
        property.IsBooked = false;
        property.ReviewedByAdminId = adminUserId;
        property.ReviewedAt = DateTime.UtcNow;
        property.PublishedAt = DateTime.UtcNow;
        property.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            property.SellerProfile.UserId,
            "Property approved",
            $"Your property '{property.Title}' has been approved and is now live.",
            "property_approved",
            property.Id,
            "property"
        );

        var response = MapPropertyToResponse(property);
        response.Success = true;
        response.Message = "Property approved and published successfully.";

        return response;
    }

    public async Task<AdminPropertyResponse> RejectPropertyAsync(Guid adminUserId, AdminPropertyActionRequest request)
    {
        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x => x.Id == request.PropertyId);

        if (property == null)
        {
            return new AdminPropertyResponse
            {
                Success = false,
                Message = "Property not found."
            };
        }

        property.ApprovalStatus = "rejected";
        property.LiveStatus = "inactive";
        property.IsBooked = false;
        property.ReviewedByAdminId = adminUserId;
        property.ReviewedAt = DateTime.UtcNow;
        property.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            property.SellerProfile.UserId,
            "Property rejected",
            $"Your property '{property.Title}' has been rejected. Please review and update it.",
            "property_rejected",
            property.Id,
            "property"
        );

        var response = MapPropertyToResponse(property);
        response.Success = true;
        response.Message = "Property rejected successfully.";

        return response;
    }

    public async Task<AdminPropertyResponse> RestorePropertyAsync(Guid adminUserId, AdminPropertyActionRequest request)
    {
        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x => x.Id == request.PropertyId);

        if (property == null)
        {
            return new AdminPropertyResponse
            {
                Success = false,
                Message = "Property not found."
            };
        }

        if (property.ApprovalStatus != "deleted")
        {
            return new AdminPropertyResponse
            {
                Success = false,
                Message = "Only deleted properties can be restored."
            };
        }

        property.ApprovalStatus = "approved";
        property.LiveStatus = "live";
        property.IsBooked = false;
        property.ReviewedByAdminId = adminUserId;
        property.ReviewedAt = DateTime.UtcNow;
        property.PublishedAt = DateTime.UtcNow;
        property.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            property.SellerProfile.UserId,
            "Property restored",
            $"Your property '{property.Title}' has been restored and published again.",
            "property_restored",
            property.Id,
            "property"
        );

        var response = MapPropertyToResponse(property);
        response.Success = true;
        response.Message = "Property restored and published successfully.";

        return response;
    }

    public async Task<AdminPropertyResponse> PermanentDeletePropertyAsync(
        AdminPropertyDeleteRequest request,
        string webRootPath)
    {
        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x => x.Id == request.PropertyId);

        if (property == null)
        {
            return new AdminPropertyResponse
            {
                Success = false,
                Message = "Property not found."
            };
        }

        var mediaList = await _dbContext.PropertyMedia
            .Where(x => x.PropertyId == property.Id)
            .ToListAsync();

        foreach (var media in mediaList)
        {
            DeleteLocalFileIfExists(media.FileUrl, webRootPath);
        }

        var response = MapPropertyToResponse(property);
        response.Success = true;
        response.Message = "Property permanently deleted successfully.";

        _dbContext.Properties.Remove(property);
        await _dbContext.SaveChangesAsync();

        return response;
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

    private static AdminUserResponse MapUserToResponse(User user)
    {
        return new AdminUserResponse
        {
            Success = true,
            Message = "User loaded successfully.",
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            AccountType = user.AccountType,
            Status = user.Status,
            LanguagePreference = user.LanguagePreference,
            CurrencyPreference = user.CurrencyPreference,
            AreaUnitPreference = user.AreaUnitPreference,
            ThemePreference = user.ThemePreference,
            CreatedAt = user.CreatedAt
        };
    }

    private static AdminLatestUserResponse MapLatestUserToResponse(User user)
    {
        return new AdminLatestUserResponse
        {
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            AccountType = user.AccountType,
            Status = user.Status,
            CreatedAt = user.CreatedAt
        };
    }

    private static AdminSellerResponse MapSellerToResponse(SellerProfile seller)
    {
        return new AdminSellerResponse
        {
            Success = true,
            Message = "Seller loaded successfully.",
            SellerProfileId = seller.Id,
            UserId = seller.UserId,
            FullName = seller.FullName,
            FatherName = seller.FatherName,
            CnicNumber = seller.CnicNumber,
            Muhalla = seller.Muhalla,
            City = seller.City,
            PhoneNumber = seller.PhoneNumber,
            Gender = seller.Gender,
            VerificationStatus = seller.VerificationStatus,
            UserStatus = seller.User.Status,
            CreatedAt = seller.CreatedAt
        };
    }

    private static AdminLatestSellerResponse MapLatestSellerToResponse(SellerProfile seller)
    {
        return new AdminLatestSellerResponse
        {
            SellerProfileId = seller.Id,
            UserId = seller.UserId,
            FullName = seller.FullName,
            CnicNumber = seller.CnicNumber,
            Muhalla = seller.Muhalla,
            City = seller.City,
            PhoneNumber = seller.PhoneNumber,
            VerificationStatus = seller.VerificationStatus,
            CreatedAt = seller.CreatedAt
        };
    }

    private static AdminPropertyResponse MapPropertyToResponse(Property property)
    {
        return new AdminPropertyResponse
        {
            Success = true,
            Message = "Property loaded successfully.",
            PropertyId = property.Id,
            SellerProfileId = property.SellerProfileId,
            SellerName = property.SellerProfile.FullName,
            ListingType = property.ListingType,
            PropertyType = property.PropertyType,
            Title = property.Title,
            Muhalla = property.Muhalla,
            City = property.City,
            Price = property.Price,
            HidePrice = property.HidePrice,
            AreaValue = property.AreaValue,
            AreaUnit = property.AreaUnit,
            ApprovalStatus = property.ApprovalStatus,
            LiveStatus = property.LiveStatus,
            IsBooked = property.IsBooked,
            CreatedAt = property.CreatedAt
        };
    }

    private static PropertyResponse MapPropertyToPropertyResponse(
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
                .Select(x => MapMediaToResponse(x, true, "Property media loaded successfully."))
                .ToList(),
            CreatedAt = property.CreatedAt
        };
    }

    private static AdminPropertyDetailResponse MapPropertyDetailToResponse(
        Property property,
        PropertyContact? contact,
        List<PropertyMedia> mediaList)
    {
        return new AdminPropertyDetailResponse
        {
            Success = true,
            Message = "Property detail loaded successfully.",
            PropertyId = property.Id,
            SellerProfileId = property.SellerProfileId,
            SellerName = property.SellerProfile.FullName,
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
            WhatsappNumber = contact?.WhatsappNumber,
            PhoneNumber = contact?.PhoneNumber,
            Media = mediaList
                .Select(x => MapMediaToResponse(x, true, "Property media loaded successfully."))
                .ToList(),
            CreatedAt = property.CreatedAt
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