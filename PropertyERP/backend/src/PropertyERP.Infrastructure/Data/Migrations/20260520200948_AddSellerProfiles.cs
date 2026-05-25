using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropertyERP.Infrastructure.Data.Migrations
{
    public partial class AddSellerProfiles : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "seller_profiles",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    FullName = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    FatherName = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    CnicNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Muhalla = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    City = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PhoneNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Gender = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    WhatsappNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    SimNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    VerificationStatus = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    ReviewedByAdminId = table.Column<Guid>(type: "uuid", nullable: true),
                    ReviewedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_seller_profiles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_seller_profiles_users_UserId",
                        column: x => x.UserId,
                        principalTable: "users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_seller_profiles_CnicNumber",
                table: "seller_profiles",
                column: "CnicNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_seller_profiles_UserId",
                table: "seller_profiles",
                column: "UserId",
                unique: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "seller_profiles");
        }
    }
}
