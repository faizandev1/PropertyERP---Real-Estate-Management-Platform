using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PropertyERP.Application.Interfaces;
using PropertyERP.Infrastructure.Data;
using PropertyERP.Infrastructure.Services;

namespace PropertyERP.Infrastructure.Extensions;

public static class InfrastructureServiceExtensions
{
    public static IServiceCollection AddInfrastructureServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        services.AddDbContext<AppDbContext>(options =>
        {
            options.UseNpgsql(connectionString);
        });

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<ISellerService, SellerService>();
        services.AddScoped<IAdminService, AdminService>();
        services.AddScoped<IPropertyService, PropertyService>();
        services.AddScoped<IVisitorTrackingService, VisitorTrackingService>();
        services.AddScoped<ICookieConsentService, CookieConsentService>();
        services.AddScoped<IPropertyInquiryService, PropertyInquiryService>();
        services.AddScoped<IFavoritePropertyService, FavoritePropertyService>();
        services.AddScoped<IRecentlyViewedPropertyService, RecentlyViewedPropertyService>();
        services.AddScoped<IBuyerDashboardService, BuyerDashboardService>();
        services.AddScoped<ISellerDashboardService, SellerDashboardService>();
        services.AddScoped<IHomeService, HomeService>();
        services.AddScoped<IPropertyFilterService, PropertyFilterService>();
        services.AddScoped<IAdminReportService, AdminReportService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<ISystemSettingService, SystemSettingService>();
        services.AddScoped<IFileCleanupService, FileCleanupService>();

        return services;
    }
}