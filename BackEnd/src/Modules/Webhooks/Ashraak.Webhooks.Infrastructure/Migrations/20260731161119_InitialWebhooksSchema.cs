using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ashraak.Webhooks.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialWebhooksSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "webhooks");

            migrationBuilder.CreateTable(
                name: "OutboxMessages",
                schema: "webhooks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Type = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Content = table.Column<string>(type: "text", nullable: false),
                    CreatedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ProcessedOnUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Error = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OutboxMessages", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "webhook_dead_letters",
                schema: "webhooks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    delivery_id = table.Column<Guid>(type: "uuid", nullable: false),
                    subscription_id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    payload = table.Column<string>(type: "text", nullable: false),
                    failure_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    failure_code = table.Column<int>(type: "integer", nullable: true),
                    retry_count = table.Column<int>(type: "integer", nullable: false),
                    correlation_id = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_webhook_dead_letters", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "webhook_deliveries",
                schema: "webhooks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    subscription_id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    event_version = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    correlation_id = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    payload = table.Column<string>(type: "text", nullable: false),
                    attempt_number = table.Column<int>(type: "integer", nullable: false),
                    retry_count = table.Column<int>(type: "integer", nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    response_code = table.Column<int>(type: "integer", nullable: true),
                    response_body = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: true),
                    last_failure_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    last_failure_code = table.Column<int>(type: "integer", nullable: true),
                    next_retry_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    started_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    completed_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_webhook_deliveries", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "webhook_event_definitions",
                schema: "webhooks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    event_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    version = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
                    enabled = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_webhook_event_definitions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "webhook_subscriptions",
                schema: "webhooks",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    endpoint_url = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    secret_protected = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: false),
                    enabled = table.Column<bool>(type: "boolean", nullable: false),
                    subscribed_event_names = table.Column<string>(type: "jsonb", nullable: false),
                    created_by = table.Column<Guid>(type: "uuid", nullable: false),
                    created_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_on_utc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_webhook_subscriptions", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_webhook_dead_letters_correlation_id",
                schema: "webhooks",
                table: "webhook_dead_letters",
                column: "correlation_id");

            migrationBuilder.CreateIndex(
                name: "IX_webhook_dead_letters_delivery_id",
                schema: "webhooks",
                table: "webhook_dead_letters",
                column: "delivery_id");

            migrationBuilder.CreateIndex(
                name: "IX_webhook_dead_letters_tenant_id_created_on_utc",
                schema: "webhooks",
                table: "webhook_dead_letters",
                columns: new[] { "tenant_id", "created_on_utc" });

            migrationBuilder.CreateIndex(
                name: "IX_webhook_deliveries_correlation_id",
                schema: "webhooks",
                table: "webhook_deliveries",
                column: "correlation_id");

            migrationBuilder.CreateIndex(
                name: "IX_webhook_deliveries_status_next_retry_on_utc",
                schema: "webhooks",
                table: "webhook_deliveries",
                columns: new[] { "status", "next_retry_on_utc" });

            migrationBuilder.CreateIndex(
                name: "IX_webhook_deliveries_subscription_id_started_on_utc",
                schema: "webhooks",
                table: "webhook_deliveries",
                columns: new[] { "subscription_id", "started_on_utc" });

            migrationBuilder.CreateIndex(
                name: "IX_webhook_deliveries_tenant_id_started_on_utc",
                schema: "webhooks",
                table: "webhook_deliveries",
                columns: new[] { "tenant_id", "started_on_utc" });

            migrationBuilder.CreateIndex(
                name: "IX_webhook_event_definitions_event_name",
                schema: "webhooks",
                table: "webhook_event_definitions",
                column: "event_name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_webhook_subscriptions_tenant_id_name",
                schema: "webhooks",
                table: "webhook_subscriptions",
                columns: new[] { "tenant_id", "name" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OutboxMessages",
                schema: "webhooks");

            migrationBuilder.DropTable(
                name: "webhook_dead_letters",
                schema: "webhooks");

            migrationBuilder.DropTable(
                name: "webhook_deliveries",
                schema: "webhooks");

            migrationBuilder.DropTable(
                name: "webhook_event_definitions",
                schema: "webhooks");

            migrationBuilder.DropTable(
                name: "webhook_subscriptions",
                schema: "webhooks");
        }
    }
}
