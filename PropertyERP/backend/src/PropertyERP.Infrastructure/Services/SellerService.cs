using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class SellerService : ISellerService
{
    private readonly AppDbContext _dbContext;

    public SellerService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<SellerProfileResponse> CreateSellerProfileAsync(
        Guid userId,
        SellerRegisterRequest request)
    {
        var user = await _dbContext.Users.FirstOrDefaultAsync(x => x.Id == userId);

        if (user == null)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "User not found."
            };
        }

        if (user.AccountType != "seller")
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "Only seller accounts can create seller profile."
            };
        }

        var existingProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (existingProfile != null)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "Seller profile already exists."
            };
        }

        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.FatherName) ||
            string.IsNullOrWhiteSpace(request.CnicNumber) ||
            string.IsNullOrWhiteSpace(request.Muhalla) ||
            string.IsNullOrWhiteSpace(request.City) ||
            string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            string.IsNullOrWhiteSpace(request.Gender))
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "All required seller details must be filled."
            };
        }

        var cnicExists = await _dbContext.SellerProfiles
            .AnyAsync(x => x.CnicNumber == request.CnicNumber.Trim());

        if (cnicExists)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "CNIC number already registered."
            };
        }

        var sellerProfile = new SellerProfile
        {
            UserId = userId,
            FullName = request.FullName.Trim(),
            FatherName = request.FatherName.Trim(),
            CnicNumber = request.CnicNumber.Trim(),
            Muhalla = request.Muhalla.Trim(),
            City = request.City.Trim(),
            PhoneNumber = request.PhoneNumber.Trim(),
            Gender = request.Gender.Trim(),
            WhatsappNumber = string.IsNullOrWhiteSpace(request.WhatsappNumber)
                ? null
                : request.WhatsappNumber.Trim(),
            SimNumber = string.IsNullOrWhiteSpace(request.SimNumber)
                ? null
                : request.SimNumber.Trim(),
            VerificationStatus = "pending"
        };

        user.Status = "pending";
        user.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SellerProfiles.AddAsync(sellerProfile);
        await _dbContext.SaveChangesAsync();

        return MapToResponse(
            sellerProfile,
            true,
            "Seller profile submitted successfully. Waiting for admin approval."
        );
    }

    public async Task<SellerProfileResponse> GetMySellerProfileAsync(Guid userId)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        return MapToResponse(
            sellerProfile,
            true,
            "Seller profile loaded successfully."
        );
    }

    public async Task<SellerProfileResponse> UpdateSellerProfileAsync(
        Guid userId,
        SellerProfileUpdateRequest request)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .Include(x => x.User)
            .FirstOrDefaultAsync(x => x.UserId == userId);

        if (sellerProfile == null)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "Seller profile not found."
            };
        }

        if (string.IsNullOrWhiteSpace(request.FullName) ||
            string.IsNullOrWhiteSpace(request.FatherName) ||
            string.IsNullOrWhiteSpace(request.CnicNumber) ||
            string.IsNullOrWhiteSpace(request.Muhalla) ||
            string.IsNullOrWhiteSpace(request.City) ||
            string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            string.IsNullOrWhiteSpace(request.Gender))
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "All required seller details must be filled."
            };
        }

        var cleanCnic = request.CnicNumber.Trim();

        var cnicExists = await _dbContext.SellerProfiles
            .AnyAsync(x =>
                x.CnicNumber == cleanCnic &&
                x.Id != sellerProfile.Id);

        if (cnicExists)
        {
            return new SellerProfileResponse
            {
                Success = false,
                Message = "CNIC number already registered with another seller."
            };
        }

        sellerProfile.FullName = request.FullName.Trim();
        sellerProfile.FatherName = request.FatherName.Trim();
        sellerProfile.CnicNumber = cleanCnic;
        sellerProfile.Muhalla = request.Muhalla.Trim();
        sellerProfile.City = request.City.Trim();
        sellerProfile.PhoneNumber = request.PhoneNumber.Trim();
        sellerProfile.Gender = request.Gender.Trim();
        sellerProfile.WhatsappNumber = string.IsNullOrWhiteSpace(request.WhatsappNumber)
            ? null
            : request.WhatsappNumber.Trim();
        sellerProfile.SimNumber = string.IsNullOrWhiteSpace(request.SimNumber)
            ? null
            : request.SimNumber.Trim();
        sellerProfile.UpdatedAt = DateTime.UtcNow;

        sellerProfile.User.FullName = request.FullName.Trim();
        sellerProfile.User.Phone = request.PhoneNumber.Trim();
        sellerProfile.User.UpdatedAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync();

        return MapToResponse(
            sellerProfile,
            true,
            "Seller profile updated successfully."
        );
    }

    public async Task<SellerDashboardStatsResponse> GetDashboardStatsAsync(Guid sellerUserId)
    {
        var sellerProfile = await _dbContext.SellerProfiles
            .FirstOrDefaultAsync(x => x.UserId == sellerUserId);

        if (sellerProfile == null)
        {
            return new SellerDashboardStatsResponse();
        }

        var propertyIds = await _dbContext.Properties
            .Where(x => x.SellerProfileId == sellerProfile.Id)
            .Select(x => x.Id)
            .ToListAsync();

        return new SellerDashboardStatsResponse
        {
            TotalProperties = await _dbContext.Properties
                .CountAsync(x => x.SellerProfileId == sellerProfile.Id),

            PendingProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.ApprovalStatus == "pending"),

            ApprovedProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.ApprovalStatus == "approved"),

            RejectedProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.ApprovalStatus == "rejected"),

            DeletedProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.ApprovalStatus == "deleted"),

            LiveProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.LiveStatus == "live" &&
                    x.IsBooked == false),

            InactiveProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    x.LiveStatus == "inactive"),

            BookedProperties = await _dbContext.Properties
                .CountAsync(x =>
                    x.SellerProfileId == sellerProfile.Id &&
                    (x.IsBooked == true || x.LiveStatus == "booked")),

            TotalInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x => propertyIds.Contains(x.PropertyId)),

            NewInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x =>
                    propertyIds.Contains(x.PropertyId) &&
                    x.Status == "new"),

            ContactedInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x =>
                    propertyIds.Contains(x.PropertyId) &&
                    x.Status == "contacted"),

            ClosedInquiries = await _dbContext.PropertyInquiries
                .CountAsync(x =>
                    propertyIds.Contains(x.PropertyId) &&
                    x.Status == "closed")
        };
    }

    private static SellerProfileResponse MapToResponse(
        SellerProfile sellerProfile,
        bool success,
        string message)
    {
        return new SellerProfileResponse
        {
            Success = success,
            Message = message,
            SellerProfileId = sellerProfile.Id,
            UserId = sellerProfile.UserId,
            FullName = sellerProfile.FullName,
            FatherName = sellerProfile.FatherName,
            CnicNumber = sellerProfile.CnicNumber,
            Muhalla = sellerProfile.Muhalla,
            City = sellerProfile.City,
            PhoneNumber = sellerProfile.PhoneNumber,
            Gender = sellerProfile.Gender,
            VerificationStatus = sellerProfile.VerificationStatus
        };
    }
}