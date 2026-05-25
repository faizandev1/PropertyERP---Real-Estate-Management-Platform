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
    }
}