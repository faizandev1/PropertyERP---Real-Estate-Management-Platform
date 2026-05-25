using Microsoft.EntityFrameworkCore;
using PropertyERP.Domain.Entities;

namespace PropertyERP.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();

    public DbSet<SellerProfile> SellerProfiles => Set<SellerProfile>();

    public DbSet<Property> Properties => Set<Property>();

    public DbSet<PropertyMedia> PropertyMedia => Set<PropertyMedia>();

    public DbSet<PropertyContact> PropertyContacts => Set<PropertyContact>();

    public DbSet<VisitorEvent> VisitorEvents => Set<VisitorEvent>();

    public DbSet<CookieConsent> CookieConsents => Set<CookieConsent>();

    public DbSet<PropertyInquiry> PropertyInquiries => Set<PropertyInquiry>();

    public DbSet<FavoriteProperty> FavoriteProperties => Set<FavoriteProperty>();

    public DbSet<RecentlyViewedProperty> RecentlyViewedProperties => Set<RecentlyViewedProperty>();

    public DbSet<Notification> Notifications => Set<Notification>();

    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.FullName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.Email)
                .HasMaxLength(150);

            entity.Property(x => x.Phone)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.PasswordHash)
                .HasMaxLength(500)
                .IsRequired();

            entity.Property(x => x.ProfileImageUrl)
                .HasMaxLength(500);

            entity.Property(x => x.AccountType)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Status)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.LanguagePreference)
                .HasMaxLength(20);

            entity.Property(x => x.CurrencyPreference)
                .HasMaxLength(20);

            entity.Property(x => x.AreaUnitPreference)
                .HasMaxLength(30);

            entity.Property(x => x.ThemePreference)
                .HasMaxLength(20);

            entity.HasIndex(x => x.Phone)
                .IsUnique();

            entity.HasIndex(x => x.Email)
                .IsUnique();
        });

        modelBuilder.Entity<SellerProfile>(entity =>
        {
            entity.ToTable("seller_profiles");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.FullName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.FatherName)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.CnicNumber)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Muhalla)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.City)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(x => x.PhoneNumber)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Gender)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.WhatsappNumber)
                .HasMaxLength(30);

            entity.Property(x => x.SimNumber)
                .HasMaxLength(30);

            entity.Property(x => x.VerificationStatus)
                .HasMaxLength(30)
                .IsRequired();

            entity.HasIndex(x => x.UserId)
                .IsUnique();

            entity.HasIndex(x => x.CnicNumber)
                .IsUnique();

            entity.HasOne(x => x.User)
                .WithOne()
                .HasForeignKey<SellerProfile>(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Property>(entity =>
        {
            entity.ToTable("properties");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.ListingType)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.PropertyType)
                .HasMaxLength(60)
                .IsRequired();

            entity.Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(x => x.Description)
                .HasMaxLength(3000);

            entity.Property(x => x.Muhalla)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.City)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(x => x.AddressText)
                .HasMaxLength(500);

            entity.Property(x => x.Price)
                .HasColumnType("numeric(18,2)");

            entity.Property(x => x.AreaValue)
                .HasColumnType("numeric(18,2)")
                .IsRequired();

            entity.Property(x => x.AreaUnit)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Latitude)
                .HasColumnType("numeric(10,7)");

            entity.Property(x => x.Longitude)
                .HasColumnType("numeric(10,7)");

            entity.Property(x => x.ApprovalStatus)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.LiveStatus)
                .HasMaxLength(30)
                .IsRequired();

            entity.HasOne(x => x.SellerProfile)
                .WithMany()
                .HasForeignKey(x => x.SellerProfileId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PropertyMedia>(entity =>
        {
            entity.ToTable("property_media");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.MediaType)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.FileUrl)
                .HasMaxLength(1000)
                .IsRequired();

            entity.HasOne(x => x.Property)
                .WithMany()
                .HasForeignKey(x => x.PropertyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PropertyContact>(entity =>
        {
            entity.ToTable("property_contacts");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.WhatsappNumber)
                .HasMaxLength(30);

            entity.Property(x => x.PhoneNumber)
                .HasMaxLength(30);

            entity.HasIndex(x => x.PropertyId)
                .IsUnique();

            entity.HasOne(x => x.Property)
                .WithOne()
                .HasForeignKey<PropertyContact>(x => x.PropertyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<VisitorEvent>(entity =>
        {
            entity.ToTable("visitor_events");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.VisitorId)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(x => x.EventType)
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(x => x.PageUrl)
                .HasMaxLength(1000);

            entity.Property(x => x.IpAddress)
                .HasMaxLength(100);

            entity.Property(x => x.DeviceInfo)
                .HasColumnType("text");

            entity.Property(x => x.ExtraData)
                .HasMaxLength(3000);

            entity.HasIndex(x => x.VisitorId);

            entity.HasIndex(x => x.EventType);

            entity.HasIndex(x => x.PropertyId);
        });

        modelBuilder.Entity<CookieConsent>(entity =>
        {
            entity.ToTable("cookie_consents");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.VisitorId)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(x => x.IpAddress)
                .HasMaxLength(100);

            entity.Property(x => x.DeviceInfo)
                .HasColumnType("text");

            entity.HasIndex(x => x.VisitorId);

            entity.HasIndex(x => x.UserId);
        });

        modelBuilder.Entity<PropertyInquiry>(entity =>
        {
            entity.ToTable("property_inquiries");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(x => x.PhoneNumber)
                .HasMaxLength(30)
                .IsRequired();

            entity.Property(x => x.Message)
                .HasMaxLength(1000);

            entity.Property(x => x.Status)
                .HasMaxLength(30)
                .IsRequired();

            entity.HasIndex(x => x.PropertyId);

            entity.HasIndex(x => x.BuyerUserId);

            entity.HasIndex(x => x.Status);

            entity.HasOne(x => x.Property)
                .WithMany()
                .HasForeignKey(x => x.PropertyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<FavoriteProperty>(entity =>
        {
            entity.ToTable("favorite_properties");

            entity.HasKey(x => x.Id);

            entity.HasIndex(x => new { x.BuyerUserId, x.PropertyId })
                .IsUnique();

            entity.HasIndex(x => x.BuyerUserId);

            entity.HasIndex(x => x.PropertyId);

            entity.HasOne(x => x.BuyerUser)
                .WithMany()
                .HasForeignKey(x => x.BuyerUserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Property)
                .WithMany()
                .HasForeignKey(x => x.PropertyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<RecentlyViewedProperty>(entity =>
        {
            entity.ToTable("recently_viewed_properties");

            entity.HasKey(x => x.Id);

            entity.HasIndex(x => new { x.BuyerUserId, x.PropertyId })
                .IsUnique();

            entity.HasIndex(x => x.BuyerUserId);

            entity.HasIndex(x => x.PropertyId);

            entity.HasIndex(x => x.ViewedAt);

            entity.HasOne(x => x.BuyerUser)
                .WithMany()
                .HasForeignKey(x => x.BuyerUserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(x => x.Property)
                .WithMany()
                .HasForeignKey(x => x.PropertyId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.ToTable("notifications");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(x => x.Message)
                .HasMaxLength(1000)
                .IsRequired();

            entity.Property(x => x.NotificationType)
                .HasMaxLength(50)
                .IsRequired();

            entity.Property(x => x.RelatedEntityType)
                .HasMaxLength(50);

            entity.HasIndex(x => x.UserId);

            entity.HasIndex(x => x.IsRead);

            entity.HasIndex(x => x.CreatedAt);

            entity.HasIndex(x => x.NotificationType);

            entity.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<SystemSetting>(entity =>
        {
            entity.ToTable("system_settings");

            entity.HasKey(x => x.Id);

            entity.Property(x => x.SettingKey)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(x => x.SettingValue)
                .HasMaxLength(1000)
                .IsRequired();

            entity.Property(x => x.Description)
                .HasMaxLength(500);

            entity.HasIndex(x => x.SettingKey)
                .IsUnique();

            entity.HasIndex(x => x.IsPublic);
        });
    }
}