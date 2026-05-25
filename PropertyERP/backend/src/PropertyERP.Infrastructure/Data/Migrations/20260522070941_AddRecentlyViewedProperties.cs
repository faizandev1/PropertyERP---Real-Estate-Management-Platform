using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropertyERP.Infrastructure.Data.Migrations
{
    public partial class AddRecentlyViewedProperties : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "recently_viewed_properties",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BuyerUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    PropertyId = table.Column<Guid>(type: "uuid", nullable: false),
                    ViewedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_recently_viewed_properties", x => x.Id);
                    table.ForeignKey(
                        name: "FK_recently_viewed_properties_properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_recently_viewed_properties_users_BuyerUserId",
                        column: x => x.BuyerUserId,
                        principalTable: "users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_recently_viewed_properties_BuyerUserId",
                table: "recently_viewed_properties",
                column: "BuyerUserId");

            migrationBuilder.CreateIndex(
                name: "IX_recently_viewed_properties_BuyerUserId_PropertyId",
                table: "recently_viewed_properties",
                columns: new[] { "BuyerUserId", "PropertyId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_recently_viewed_properties_PropertyId",
                table: "recently_viewed_properties",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_recently_viewed_properties_ViewedAt",
                table: "recently_viewed_properties",
                column: "ViewedAt");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "recently_viewed_properties");
        }
    }
}
