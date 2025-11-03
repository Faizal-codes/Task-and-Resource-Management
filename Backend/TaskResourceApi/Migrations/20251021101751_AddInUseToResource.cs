using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TaskResourceApi.Migrations
{
    /// <inheritdoc />
    public partial class AddInUseToResource : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "InUse",
                table: "Resources",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "InUse",
                table: "Resources");
        }
    }
}
