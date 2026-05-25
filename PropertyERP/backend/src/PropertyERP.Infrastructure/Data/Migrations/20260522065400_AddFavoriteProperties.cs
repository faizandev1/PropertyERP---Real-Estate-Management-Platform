using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropertyERP.Infrastructure.Data.Migrations
{
    public partial class AddFavoriteProperties : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "favorite_properties",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    BuyerUserId = table.Column<Guid>(type: "uuid", nullable: false),
                    PropertyId = table.Column<Guid>(type: "uuid", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_favorite_properties", x => x.Id);
                    table.ForeignKey(
                        name: "FK_favorite_properties_properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_favorite_properties_users_BuyerUserId",
                        column: x => x.BuyerUserId,
                        principalTable: "users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_favorite_properties_BuyerUserId",
                table: "favorite_properties",
                column: "BuyerUserId");

            migrationBuilder.CreateIndex(
                name: "IX_favorite_properties_BuyerUserId_PropertyId",
                table: "favorite_properties",
                columns: new[] { "BuyerUserId", "PropertyId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_favorite_properties_PropertyId",
                table: "favorite_properties",
                column: "PropertyId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "favorite_properties");
        }
    }
}
