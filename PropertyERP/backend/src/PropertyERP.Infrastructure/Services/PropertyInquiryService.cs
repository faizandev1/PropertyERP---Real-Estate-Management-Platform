using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class PropertyInquiryService : IPropertyInquiryService
{
    private readonly AppDbContext _dbContext;
    private readonly INotificationService _notificationService;

    public PropertyInquiryService(
        AppDbContext dbContext,
        INotificationService notificationService)
    {
        _dbContext = dbContext;
        _notificationService = notificationService;
    }

    public async Task<PropertyInquiryResponse> CreateInquiryAsync(
        Guid? buyerUserId,
        PropertyInquiryRequest request)
    {
        if (request.PropertyId == Guid.Empty)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Property ID is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Name is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.PhoneNumber))
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Phone number is required."
            };
        }

        var cleanName = request.Name.Trim();
        var cleanPhoneNumber = request.PhoneNumber.Trim();

        if (cleanName.Length < 2)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Name must be at least 2 characters."
            };
        }

        if (cleanPhoneNumber.Length < 10 || cleanPhoneNumber.Length > 20)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Phone number must be between 10 and 20 characters."
            };
        }

        var property = await _dbContext.Properties
            .Include(x => x.SellerProfile)
            .FirstOrDefaultAsync(x =>
                x.Id == request.PropertyId &&
                x.ApprovalStatus == "approved" &&
                x.LiveStatus == "live" &&
                x.IsBooked == false);

        if (property == null)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Property not found or not available."
            };
        }

        var duplicateSince = DateTime.UtcNow.AddHours(-24);

        var duplicateInquiryExists = await _dbContext.PropertyInquiries
            .AnyAsync(x =>
                x.PropertyId == property.Id &&
                x.PhoneNumber == cleanPhoneNumber &&
                x.CreatedAt >= duplicateSince);

        if (duplicateInquiryExists)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "You have already submitted an inquiry for this property recently."
            };
        }

        var inquiry = new PropertyInquiry
        {
            PropertyId = property.Id,
            BuyerUserId = buyerUserId,
            Name = cleanName,
            PhoneNumber = cleanPhoneNumber,
            Message = string.IsNullOrWhiteSpace(request.Message) ? null : request.Message.Trim(),
            Status = "new"
        };

        await _dbContext.PropertyInquiries.AddAsync(inquiry);
        await _dbContext.SaveChangesAsync();

        await _notificationService.CreateNotificationAsync(
            property.SellerProfile.UserId,
            "New property inquiry",
            $"You received a new inquiry for property '{property.Title}' from {inquiry.Name}.",
            "new_inquiry",
            inquiry.Id,
            "property_inquiry"
        );

        return MapToResponse(
            inquiry,
            property.Title,
            true,
            "Inquiry submitted successfully."
        );
    }

    public async Task<BuyerDashboardStatsResponse> GetBuyerDashboardStatsAsync(Guid buyerUserId)
    {
        return new BuyerDashboardStatsResponse
        {
            TotalInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x => x.BuyerUserId == buyerUserId),

            NewInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "new"),

            ContactedInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "contacted"),

            ClosedInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x => x.BuyerUserId == buyerUserId && x.Status == "closed")
        };
    }

    public async Task<List<PropertyInquiryResponse>> GetMyBuyerInquiriesAsync(
        Guid buyerUserId,
        string? status)
    {
        var query = _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .Where(x => x.BuyerUserId == buyerUserId)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var allowedStatuses = new[] { "new", "contacted", "closed" };
            var cleanStatus = status.Trim().ToLower();

            if (!allowedStatuses.Contains(cleanStatus))
            {
                return new List<PropertyInquiryResponse>();
            }

            query = query.Where(x => x.Status == cleanStatus);
        }

        var inquiries = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return inquiries
            .Select(x => MapToResponse(
                x,
                x.Property.Title,
                true,
                "Inquiry loaded successfully."
            ))
            .ToList();
    }

    public async Task<List<PropertyInquiryResponse>> GetMySellerInquiriesAsync(
        Guid sellerUserId,
        string? status)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == sellerUserId);

        if (sellerProfile == null)
        {
            return new List<PropertyInquiryResponse>();
        }

        var query = _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .Where(x => x.Property.SellerProfileId == sellerProfile.Id)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var allowedStatuses = new[] { "new", "contacted", "closed" };
            var cleanStatus = status.Trim().ToLower();

            if (!allowedStatuses.Contains(cleanStatus))
            {
                return new List<PropertyInquiryResponse>();
            }

            query = query.Where(x => x.Status == cleanStatus);
        }

        var inquiries = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return inquiries
            .Select(x => MapToResponse(
                x,
                x.Property.Title,
                true,
                "Inquiry loaded successfully."
            ))
            .ToList();
    }

    public async Task<List<PropertyInquiryResponse>> GetAllInquiriesAsync(string? status)
    {
        var query = _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var allowedStatuses = new[] { "new", "contacted", "closed" };
            var cleanStatus = status.Trim().ToLower();

            if (!allowedStatuses.Contains(cleanStatus))
            {
                return new List<PropertyInquiryResponse>();
            }

            query = query.Where(x => x.Status == cleanStatus);
        }

        var inquiries = await query
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync();

        return inquiries
            .Select(x => MapToResponse(
                x,
                x.Property.Title,
                true,
                "Inquiry loaded successfully."
            ))
            .ToList();
    }

    public async Task<PropertyInquiryResponse> GetInquiryDetailAsync(
        Guid userId,
        string role,
        Guid inquiryId)
    {
        var cleanRole = role.Trim().ToLower();

        if (cleanRole != "buyer" && cleanRole != "seller" && cleanRole != "admin")
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "You do not have permission to view this inquiry."
            };
        }

        var inquiry = await _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .FirstOrDefaultAsync(x => x.Id == inquiryId);

        if (inquiry == null)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Inquiry not found."
            };
        }

        if (cleanRole == "buyer" && inquiry.BuyerUserId != userId)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "You can only view your own inquiries."
            };
        }

        if (cleanRole == "seller")
        {
            var sellerProfile = await _dbContext.SellerProfiles
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (sellerProfile == null)
            {
                return new PropertyInquiryResponse
                {
                    Success = false,
                    Message = "Seller profile not found."
                };
            }

            if (inquiry.Property.SellerProfileId != sellerProfile.Id)
            {
                return new PropertyInquiryResponse
                {
                    Success = false,
                    Message = "You can only view inquiries for your own properties."
                };
            }
        }

        return MapToResponse(
            inquiry,
            inquiry.Property.Title,
            true,
            "Inquiry detail loaded successfully."
        );
    }

    public async Task<PropertyInquiryResponse> MarkInquiryStatusAsync(
        Guid userId,
        string role,
        Guid inquiryId,
        string status)
    {
        var allowedStatuses = new[] { "new", "contacted", "closed" };

        if (string.IsNullOrWhiteSpace(status))
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Inquiry status is required."
            };
        }

        var cleanStatus = status.Trim().ToLower();

        if (!allowedStatuses.Contains(cleanStatus))
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Invalid inquiry status. Allowed values are new, contacted, closed."
            };
        }

        var cleanRole = role.Trim().ToLower();

        if (cleanRole != "seller" && cleanRole != "admin")
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "You do not have permission to update inquiry status."
            };
        }

        var inquiry = await _dbContext.PropertyInquiries
            .Include(x => x.Property)
            .FirstOrDefaultAsync(x => x.Id == inquiryId);

        if (inquiry == null)
        {
            return new PropertyInquiryResponse
            {
                Success = false,
                Message = "Inquiry not found."
            };
        }

        if (cleanRole == "seller")
        {
            var sellerProfile = await _dbContext.SellerProfiles
                .FirstOrDefaultAsync(x => x.UserId == userId);

            if (sellerProfile == null)
            {
                return new PropertyInquiryResponse
                {
                    Success = false,
                    Message = "Seller profile not found."
                };
            }

            if (inquiry.Property.SellerProfileId != sellerProfile.Id)
            {
                return new PropertyInquiryResponse
                {
                    Success = false,
                    Message = "You can only update inquiries for your own properties."
                };
            }
        }

        inquiry.Status = cleanStatus;
        inquiry.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        await NotifyBuyerForInquiryStatusAsync(inquiry, cleanStatus);

        return MapToResponse(
            inquiry,
            inquiry.Property.Title,
            true,
            "Inquiry status updated successfully."
        );
    }

    private async Task NotifyBuyerForInquiryStatusAsync(
        PropertyInquiry inquiry,
        string status)
    {
        if (!inquiry.BuyerUserId.HasValue)
        {
            return;
        }

        var title = status switch
        {
            "contacted" => "Inquiry contacted",
            "closed" => "Inquiry closed",
            _ => "Inquiry status updated"
        };

        var message = status switch
        {
            "contacted" => $"Your inquiry for property '{inquiry.Property.Title}' has been marked as contacted.",
            "closed" => $"Your inquiry for property '{inquiry.Property.Title}' has been closed.",
            _ => $"Your inquiry for property '{inquiry.Property.Title}' status has been updated to {status}."
        };

        await _notificationService.CreateNotificationAsync(
            inquiry.BuyerUserId.Value,
            title,
            message,
            "inquiry_status_updated",
            inquiry.Id,
            "property_inquiry"
        );
    }

    private static PropertyInquiryResponse MapToResponse(
        PropertyInquiry inquiry,
        string propertyTitle,
        bool success,
        string message)
    {
        return new PropertyInquiryResponse
        {
            Success = success,
            Message = message,
            InquiryId = inquiry.Id,
            PropertyId = inquiry.PropertyId,
            BuyerUserId = inquiry.BuyerUserId,
            Name = inquiry.Name,
            PhoneNumber = inquiry.PhoneNumber,
            InquiryMessage = inquiry.Message,
            Status = inquiry.Status,
            PropertyTitle = propertyTitle,
            CreatedAt = inquiry.CreatedAt
        };
    }
}