using Microsoft.EntityFrameworkCore;
using PropertyERP.Application.DTOs;
using PropertyERP.Application.Interfaces;
using PropertyERP.Domain.Entities;
using PropertyERP.Infrastructure.Data;

namespace PropertyERP.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _dbContext;
    private readonly IJwtTokenService _jwtTokenService;

    public AuthService(
        AppDbContext dbContext,
        IJwtTokenService jwtTokenService)
    {
        _dbContext = dbContext;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.FullName))
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Full name is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.Phone))
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Phone number is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Password is required."
            };
        }

        var accountType = request.AccountType.ToLower().Trim();

        if (accountType != "buyer" && accountType != "seller" && accountType != "admin")
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Invalid account type."
            };
        }

        var phone = request.Phone.Trim();
        var email = string.IsNullOrWhiteSpace(request.Email)
            ? null
            : request.Email.Trim().ToLower();

        var phoneExists = await _dbContext.Users
            .AnyAsync(x => x.Phone == phone);

        if (phoneExists)
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Phone number already registered."
            };
        }

        if (!string.IsNullOrWhiteSpace(email))
        {
            var emailExists = await _dbContext.Users
                .AnyAsync(x => x.Email == email);

            if (emailExists)
            {
                return new AuthResponse
                {
                    Success = false,
                    Message = "Email already registered."
                };
            }
        }

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Email = email,
            Phone = phone,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            AccountType = accountType,
            Status = accountType == "seller" ? "pending" : "active",
            LanguagePreference = "en",
            CurrencyPreference = "PKR",
            AreaUnitPreference = "marla",
            ThemePreference = "light"
        };

        await _dbContext.Users.AddAsync(user);
        await _dbContext.SaveChangesAsync();

        var token = _jwtTokenService.GenerateToken(user);

        return new AuthResponse
        {
            Success = true,
            Message = accountType == "seller"
                ? "Seller account registered. Waiting for admin approval."
                : "Account registered successfully.",
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            AccountType = user.AccountType,
            Status = user.Status,
            Token = token
        };
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.PhoneOrEmail))
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Phone or email is required."
            };
        }

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Password is required."
            };
        }

        var loginValue = request.PhoneOrEmail.Trim().ToLower();

        var user = await _dbContext.Users
            .FirstOrDefaultAsync(x =>
                x.Phone == loginValue ||
                x.Email == loginValue);

        if (user == null)
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Invalid login details."
            };
        }

        var passwordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);

        if (!passwordValid)
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Invalid login details."
            };
        }

        if (user.Status == "blocked")
        {
            return new AuthResponse
            {
                Success = false,
                Message = "Your account is blocked. Please contact admin."
            };
        }

        var token = _jwtTokenService.GenerateToken(user);

        return new AuthResponse
        {
            Success = true,
            Message = "Login successful.",
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Phone = user.Phone,
            AccountType = user.AccountType,
            Status = user.Status,
            Token = token
        };
    }
}