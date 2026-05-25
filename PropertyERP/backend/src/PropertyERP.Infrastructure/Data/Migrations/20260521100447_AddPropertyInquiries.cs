using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PropertyERP.Infrastructure.Data.Migrations
{
    public partial class AddPropertyInquiries : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "property_inquiries",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    PropertyId = table.Column<Guid>(type: "uuid", nullable: false),
                    BuyerUserId = table.Column<Guid>(type: "uuid", nullable: true),
                    Name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    PhoneNumber = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Message = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_property_inquiries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_property_inquiries_properties_PropertyId",
                        column: x => x.PropertyId,
                        principalTable: "properties",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_property_inquiries_BuyerUserId",
                table: "property_inquiries",
                column: "BuyerUserId");

            migrationBuilder.CreateIndex(
                name: "IX_property_inquiries_PropertyId",
                table: "property_inquiries",
                column: "PropertyId");

            migrationBuilder.CreateIndex(
                name: "IX_property_inquiries_Status",
                table: "property_inquiries",
                column: "Status");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "property_inquiries");
        }
    }
}
