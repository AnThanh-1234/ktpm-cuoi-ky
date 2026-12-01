using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ecommerce.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderTrackingAndIdempotency : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "variant_id",
                table: "order_line",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "variant_label",
                table: "order_line",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "idempotency_key",
                table: "order",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "tracking_id",
                table: "order",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ix_order_customer_id_idempotency_key",
                table: "order",
                columns: new[] { "customer_id", "idempotency_key" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ix_order_customer_id_idempotency_key",
                table: "order");

            migrationBuilder.DropColumn(
                name: "variant_id",
                table: "order_line");

            migrationBuilder.DropColumn(
                name: "variant_label",
                table: "order_line");

            migrationBuilder.DropColumn(
                name: "idempotency_key",
                table: "order");

            migrationBuilder.DropColumn(
                name: "tracking_id",
                table: "order");
        }
    }
}
